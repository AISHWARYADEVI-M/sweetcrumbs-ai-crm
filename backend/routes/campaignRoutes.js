const express = require("express");
const router = express.Router();

const Customer = require("../models/Customer");
const Campaign = require("../models/Campaign");
const Communication = require("../models/Communication");
const { parseAudience, buildQuery } = require("../services/aiService");
const { generateCampaign, explainSegment } = require("../services/aiCampaignService");
const { dispatchCampaign } = require("../services/channelService");

// ─────────────────────────────────────────────
// GET /api/campaign/all — list all campaigns
// ─────────────────────────────────────────────
router.get("/all", async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });

    const enriched = campaigns.map((c) => {
      const sent = c.stats.sent || 0;
      const delivered = c.stats.delivered || 0;
      const clicked = c.stats.clicked || 0;
      const opened = c.stats.opened || 0;

      return {
        id: c._id,
        name: c.name,
        message: c.message,
        channel: c.channel,
        audienceSize: c.audienceSize,
        status: c.status,
        segment: c.segment,
        stats: c.stats,
        deliveryRate: sent ? +((delivered / sent) * 100).toFixed(1) : 0,
        openRate: sent ? +((opened / sent) * 100).toFixed(1) : 0,
        clickRate: sent ? +((clicked / sent) * 100).toFixed(1) : 0,
        createdAt: c.createdAt,
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────
// GET /api/campaign/:id — single campaign detail
// ─────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });

    const communications = await Communication.find({ campaignId: req.params.id })
      .populate("customerId", "name email preference city")
      .sort({ createdAt: -1 })
      .limit(50);

    const sent = campaign.stats.sent || 0;
    const delivered = campaign.stats.delivered || 0;
    const clicked = campaign.stats.clicked || 0;
    const opened = campaign.stats.opened || 0;

    res.json({
      id: campaign._id,
      name: campaign.name,
      message: campaign.message,
      channel: campaign.channel,
      audienceSize: campaign.audienceSize,
      status: campaign.status,
      segment: campaign.segment,
      stats: campaign.stats,
      deliveryRate: sent ? +((delivered / sent) * 100).toFixed(1) : 0,
      openRate: sent ? +((opened / sent) * 100).toFixed(1) : 0,
      clickRate: sent ? +((clicked / sent) * 100).toFixed(1) : 0,
      createdAt: campaign.createdAt,
      communications,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/campaign/ai-generate — AI generates campaign preview
// ─────────────────────────────────────────────
router.post("/ai-generate", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt is required" });

    const result = await generateCampaign(prompt);

    // Preview audience size
    const filter = result.filter || {};
    const query = buildQuery(filter);
    const audienceSize = await Customer.countDocuments(query);

    const explanation = await explainSegment(filter, audienceSize);

    res.json({ ...result, audienceSize, explanation });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/campaign/preview-segment — preview audience for a filter
// ─────────────────────────────────────────────
router.post("/preview-segment", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "Prompt is required" });

    const filter = await parseAudience(prompt);
    const query = buildQuery(filter);
    const customers = await Customer.find(query).select(
      "name email preference totalSpend loyaltyScore city lastOrderDate"
    );

    res.json({
      filter,
      audienceSize: customers.length,
      customers,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─────────────────────────────────────────────
// POST /api/campaign/send — create and launch a campaign
// ─────────────────────────────────────────────
router.post("/send", async (req, res) => {
  try {
    const { name, message, channel, filter } = req.body;

    if (!name || !message) {
      return res.status(400).json({ error: "name and message are required" });
    }

    const query = buildQuery(filter || {});
    const customers = await Customer.find(query);

    if (customers.length === 0) {
      return res.status(400).json({
        error: "No customers match this segment. Please broaden your filters.",
      });
    }

    const campaign = await Campaign.create({
      name,
      message,
      channel: channel || "whatsapp",
      audienceSize: customers.length,
      segment: filter || {},
      status: "processing",
    });

    // Kick off async channel simulation (non-blocking)
    dispatchCampaign({
      campaign,
      customers,
      message,
      channel: channel || "whatsapp",
    });

    res.json({
      success: true,
      campaign: {
        id: campaign._id,
        name: campaign.name,
        message: campaign.message,
        channel: campaign.channel,
        audienceSize: campaign.audienceSize,
        status: campaign.status,
      },
      audienceSize: customers.length,
      message: "Campaign is being dispatched 🚀",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
