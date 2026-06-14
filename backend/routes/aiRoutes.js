const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");
const { parseAudience, buildQuery } = require("../services/aiService");
const { generateCampaign, explainSegment } = require("../services/aiCampaignService");

// POST /api/ai/segment — parse natural language into audience
router.post("/segment", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });

    const filter = await parseAudience(prompt);
    const query = buildQuery(filter);
    const customers = await Customer.find(query).select(
      "name email preference totalSpend loyaltyScore city lastOrderDate"
    );

    const explanation = await explainSegment(filter, customers.length);

    res.json({
      filter,
      audienceSize: customers.length,
      customers,
      explanation,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ai/chat — conversational AI assistant
router.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ error: "message is required" });

    const OpenAI = require("openai");
    const client = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
    });

    // Gather live context from DB
    const [totalCustomers, Campaign] = await Promise.all([
      Customer.countDocuments(),
      require("../models/Campaign"),
    ]);
    const totalCampaigns = await Campaign.countDocuments();
    const revenueAgg = await Customer.aggregate([
      { $group: { _id: null, total: { $sum: "$totalSpend" } } },
    ]);

    const context = `SweetCrumbs is a premium bakery brand.
Current data: ${totalCustomers} customers, ${totalCampaigns} campaigns, ₹${(revenueAgg[0]?.total || 0).toLocaleString()} total customer spend.`;

    const completion = await client.chat.completions.create({
      model: "meta-llama/llama-3-8b-instruct",
      messages: [
        {
          role: "system",
          content: `You are an AI assistant for SweetCrumbs CRM. Help marketers with segmentation, campaign ideas, and analysis.

${context}

Be concise, helpful, and specific. Use bakery context. If asked to create a campaign, suggest using the Campaign Creator tool.`,
        },
        { role: "user", content: message },
      ],
    });

    res.json({ reply: completion.choices[0].message.content.trim() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
