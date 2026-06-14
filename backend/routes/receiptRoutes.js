/**
 * Receipt API — receives delivery event callbacks from the channel service.
 * This is the CRM's "webhook" endpoint that the channel service calls.
 */

const express = require("express");
const router = express.Router();

const Communication = require("../models/Communication");
const Campaign = require("../models/Campaign");

// POST /api/campaign/receipt — channel service callback
router.post("/", async (req, res) => {
  try {
    const { communicationId, campaignId, status, timestamp, channel } = req.body;

    if (!communicationId || !status) {
      return res.status(400).json({ error: "communicationId and status are required" });
    }

    // Update the individual communication record
    await Communication.findByIdAndUpdate(communicationId, {
      status,
      $push: {
        statusHistory: {
          status,
          timestamp: timestamp ? new Date(timestamp) : new Date(),
        },
      },
    });

    // Increment campaign aggregate stats
    const validStats = ["sent", "delivered", "opened", "read", "clicked", "failed"];
    if (validStats.includes(status)) {
      await Campaign.findByIdAndUpdate(campaignId, {
        $inc: { [`stats.${status}`]: 1 },
      });
    }

    console.log(`📬 Receipt: [${channel || "?"}] comm=${communicationId} → ${status}`);

    res.json({ success: true });
  } catch (err) {
    console.error("Receipt error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
