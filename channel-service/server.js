/**
 * SweetCrumbs Channel Service — Stubbed Delivery Provider
 *
 * This is a separate microservice that simulates a real messaging channel
 * (WhatsApp, SMS, Email, RCS). It receives send requests from the CRM backend
 * and asynchronously fires delivery event callbacks back to the CRM.
 *
 * Flow:
 *   CRM → POST /send → Channel Service
 *   Channel Service → POST {crmCallbackUrl}/receipt → CRM (async, delayed)
 *
 * This mirrors real provider patterns like Twilio webhooks, Meta Cloud API
 * delivery status callbacks, etc.
 */

require("dotenv").config();

const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const CRM_CALLBACK_URL = process.env.CRM_URL || "http://localhost:5000";

// Delivery event weights: simulates realistic engagement funnel
const DELIVERY_OUTCOMES = [
  { status: "delivered", weight: 40 },
  { status: "opened", weight: 25 },
  { status: "read", weight: 15 },
  { status: "clicked", weight: 10 },
  { status: "failed", weight: 10 },
];

function pickOutcome() {
  const total = DELIVERY_OUTCOMES.reduce((s, o) => s + o.weight, 0);
  let rand = Math.random() * total;
  for (const outcome of DELIVERY_OUTCOMES) {
    rand -= outcome.weight;
    if (rand <= 0) return outcome.status;
  }
  return "delivered";
}

/**
 * POST /send
 * Body: { communicationId, campaignId, recipient, message, channel }
 */
app.post("/send", async (req, res) => {
  const { communicationId, campaignId, recipient, message, channel } = req.body;

  if (!communicationId || !campaignId) {
    return res.status(400).json({ error: "communicationId and campaignId are required" });
  }

  // Acknowledge immediately (like a real provider would)
  res.json({
    accepted: true,
    communicationId,
    message: `Message queued for delivery via ${channel || "whatsapp"}`,
  });

  // Async: simulate delivery callback after random delay (1–6 seconds)
  const delay = 1000 + Math.random() * 5000;

  setTimeout(async () => {
    const status = pickOutcome();

    try {
      await axios.post(`${CRM_CALLBACK_URL}/api/campaign/receipt`, {
        communicationId,
        campaignId,
        status,
        timestamp: new Date().toISOString(),
        channel: channel || "whatsapp",
      });

      console.log(
        `📡 [${(channel || "whatsapp").toUpperCase()}] ${recipient?.name || communicationId} → ${status}`
      );
    } catch (err) {
      console.error(`Callback failed for ${communicationId}:`, err.message);
    }
  }, delay);
});

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "SweetCrumbs Channel Service", version: "1.0.0" });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`📡 Channel Service running on port ${PORT}`);
});
