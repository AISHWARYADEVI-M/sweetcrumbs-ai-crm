/**
 * Stubbed Channel Service
 *
 * Simulates a real messaging channel provider (WhatsApp, SMS, Email, RCS).
 * Flow:
 *   1. CRM calls sendToChannel() for each recipient
 *   2. Channel service asynchronously fires back delivery events
 *   3. CRM updates Communication + Campaign stats based on callbacks
 *
 * This mirrors real provider callback patterns (Twilio status webhooks, etc.)
 */

const Communication = require("../models/Communication");
const Campaign = require("../models/Campaign");

// Weighted random event simulation
// Probabilities: delivered 70%, opened 50% of delivered, clicked 25% of opened, failed 10%
function pickEvent() {
  const roll = Math.random();
  if (roll < 0.10) return "failed";
  if (roll < 0.80) {
    const engagementRoll = Math.random();
    if (engagementRoll < 0.30) return "clicked";
    if (engagementRoll < 0.60) return "opened";
    if (engagementRoll < 0.80) return "read";
    return "delivered";
  }
  return "delivered";
}

/**
 * Simulate sending a single message and receiving async delivery callbacks.
 * Mimics: CRM → Channel Provider → Callback → CRM receipt endpoint
 */
async function sendToChannel({ communicationId, campaignId, customer, message, channel }) {
  try {
    // Mark as sent immediately
    await Communication.findByIdAndUpdate(communicationId, {
      status: "sent",
      $push: { statusHistory: { status: "sent", timestamp: new Date() } },
    });

    await Campaign.findByIdAndUpdate(campaignId, {
      $inc: { "stats.sent": 1 },
    });

    // Simulate async callback from channel provider (1–5 second delay)
    const delay = 1000 + Math.random() * 4000;

    setTimeout(async () => {
      const finalStatus = pickEvent();

      try {
        // Update communication record with final delivery event
        await Communication.findByIdAndUpdate(communicationId, {
          status: finalStatus,
          $push: { statusHistory: { status: finalStatus, timestamp: new Date() } },
        });

        // Update campaign stats
        await Campaign.findByIdAndUpdate(campaignId, {
          $inc: { [`stats.${finalStatus}`]: 1 },
        });

        console.log(
          `📡 [${channel.toUpperCase()}] ${customer.name} → ${finalStatus}`
        );
      } catch (err) {
        console.error("Channel callback error:", err.message);
      }
    }, delay);
  } catch (err) {
    console.error("sendToChannel error:", err.message);
  }
}

/**
 * Dispatch all communications for a campaign.
 * Marks campaign as "completed" after all simulations finish.
 */
async function dispatchCampaign({ campaign, customers, message, channel }) {
  const communications = [];

  for (const customer of customers) {
    // Create individual communication record per recipient
    const comm = await Communication.create({
      campaignId: campaign._id,
      customerId: customer._id,
      channel,
      message,
      status: "queued",
      statusHistory: [{ status: "queued", timestamp: new Date() }],
    });

    communications.push(comm);

    // Stagger sends slightly to avoid thundering-herd on DB
    const stagger = communications.length * 50;

    setTimeout(() => {
      sendToChannel({
        communicationId: comm._id,
        campaignId: campaign._id,
        customer,
        message,
        channel,
      });
    }, stagger);
  }

  // Mark campaign completed after estimated delivery window
  const completionDelay = customers.length * 50 + 7000;
  setTimeout(async () => {
    try {
      await Campaign.findByIdAndUpdate(campaign._id, { status: "completed" });
      console.log(`✅ Campaign "${campaign.name}" marked completed`);
    } catch (err) {
      console.error("Campaign completion error:", err.message);
    }
  }, completionDelay);

  return communications.length;
}

module.exports = { dispatchCampaign };
