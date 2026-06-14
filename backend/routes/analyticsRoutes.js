const express = require("express");
const router = express.Router();
const Campaign = require("../models/Campaign");
const Customer = require("../models/Customer");

// GET /api/analytics/overview — dashboard summary stats
router.get("/overview", async (req, res) => {
  try {
    const [totalCustomers, campaigns] = await Promise.all([
      Customer.countDocuments(),
      Campaign.find().sort({ createdAt: -1 }),
    ]);

    const totalRevenue = await Customer.aggregate([
      { $group: { _id: null, total: { $sum: "$totalSpend" } } },
    ]);

    const totalCampaigns = campaigns.length;
    const activeCampaigns = campaigns.filter((c) => c.status === "processing").length;

    const aggregatedStats = campaigns.reduce(
      (acc, c) => {
        acc.sent += c.stats.sent || 0;
        acc.delivered += c.stats.delivered || 0;
        acc.opened += c.stats.opened || 0;
        acc.clicked += c.stats.clicked || 0;
        acc.failed += c.stats.failed || 0;
        return acc;
      },
      { sent: 0, delivered: 0, opened: 0, clicked: 0, failed: 0 }
    );

    const avgDeliveryRate = aggregatedStats.sent
      ? +((aggregatedStats.delivered / aggregatedStats.sent) * 100).toFixed(1)
      : 0;

    // Preference breakdown
    const preferenceBreakdown = await Customer.aggregate([
      { $group: { _id: "$preference", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent campaigns (last 7)
    const recentCampaigns = campaigns.slice(0, 7).map((c) => ({
      id: c._id,
      name: c.name,
      status: c.status,
      sent: c.stats.sent,
      delivered: c.stats.delivered,
      channel: c.channel,
      createdAt: c.createdAt,
    }));

    res.json({
      totalCustomers,
      totalRevenue: totalRevenue[0]?.total || 0,
      totalCampaigns,
      activeCampaigns,
      aggregatedStats,
      avgDeliveryRate,
      preferenceBreakdown,
      recentCampaigns,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/analytics/campaigns — campaign list with enriched stats
router.get("/campaigns", async (req, res) => {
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

module.exports = router;
