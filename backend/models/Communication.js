const mongoose = require("mongoose");

const communicationSchema = new mongoose.Schema(
  {
    campaignId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Campaign",
      required: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    channel: {
      type: String,
      enum: ["whatsapp", "sms", "email", "rcs"],
      default: "whatsapp",
    },
    message: String,
    status: {
      type: String,
      enum: ["queued", "sent", "delivered", "opened", "read", "clicked", "failed"],
      default: "queued",
    },
    statusHistory: [
      {
        status: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Communication", communicationSchema);
