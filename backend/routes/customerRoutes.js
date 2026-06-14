const express = require("express");
const router = express.Router();
const Customer = require("../models/Customer");

// GET /api/customers — list customers with optional search/filter
router.get("/", async (req, res) => {
  try {
    const { search, preference, minSpend, maxSpend, page = 1, limit = 50 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { city: { $regex: search, $options: "i" } },
      ];
    }

    if (preference) query.preference = preference;
    if (minSpend || maxSpend) {
      query.totalSpend = {};
      if (minSpend) query.totalSpend.$gte = Number(minSpend);
      if (maxSpend) query.totalSpend.$lte = Number(maxSpend);
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Customer.countDocuments(query);
    const customers = await Customer.find(query)
      .sort({ totalSpend: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ customers, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/:id — single customer
router.get("/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json(customer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
