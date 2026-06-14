const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");

// GET /api/dashboard/stats — quick stats for top bar
router.get("/stats", async (req, res) => {
  try {
    const customers = await Customer.find().select("totalSpend preference loyaltyScore");

    const totalCustomers = customers.length;
    const totalRevenue = customers.reduce((sum, c) => sum + (c.totalSpend || 0), 0);
    const highValueCustomers = customers.filter((c) => c.totalSpend > 30000).length;
    const avgLoyalty = customers.length
      ? +(customers.reduce((s, c) => s + (c.loyaltyScore || 0), 0) / customers.length).toFixed(1)
      : 0;

    // Preference breakdown
    const prefMap = {};
    customers.forEach((c) => {
      if (c.preference) prefMap[c.preference] = (prefMap[c.preference] || 0) + 1;
    });
    const preferenceBreakdown = Object.entries(prefMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    res.json({
      totalCustomers,
      totalRevenue,
      highValueCustomers,
      avgLoyalty,
      preferenceBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
