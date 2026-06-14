const mongoose = require("mongoose");

const customerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: String,
    preference: {
      type: String,
      enum: [
        "Vegan",
        "Gluten-Free",
        "Traditional Cakes",
        "Pastries",
        "Sugar-Free",
        "Cupcakes",
        "Birthday Cakes",
        "Keto Desserts",
      ],
    },
    totalSpend: { type: Number, default: 0 },
    loyaltyScore: { type: Number, default: 0, min: 0, max: 100 },
    lastOrderDate: Date,
    city: String,
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Customer", customerSchema);
