const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    message: { type: String, required: true },
    channel: {
      type: String,
      enum: ["whatsapp", "sms", "email", "rcs"],
      default: "whatsapp",
    },
    audienceSize: { type: Number, default: 0 },
    segment: {
      preference: String,
      minSpend: Number,
      minLoyaltyScore: Number,
      inactiveDays: Number,
    },
    status: {
      type: String,
      enum: ["draft", "processing", "completed", "failed"],
      default: "processing",
    },
    stats: {
      sent: { type: Number, default: 0 },
      delivered: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      read: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Campaign", campaignSchema);
