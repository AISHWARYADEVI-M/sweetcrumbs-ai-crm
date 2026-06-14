require("dotenv").config();

const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");

const Customer = require("../models/Customer");

const preferences = [
  "Vegan",
  "Gluten-Free",
  "Traditional Cakes",
  "Pastries",
  "Sugar-Free",
  "Cupcakes",
  "Birthday Cakes",
  "Keto Desserts",
];

const cities = [
  "Mumbai",
  "Delhi",
  "Bangalore",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Jaipur",
  "Ahmedabad",
  "Surat",
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  await Customer.deleteMany();
  console.log("🗑️  Cleared existing customers");

  const customers = [];

  for (let i = 0; i < 200; i++) {
    const preference = preferences[Math.floor(Math.random() * preferences.length)];
    const totalSpend = Math.floor(Math.random() * 80000) + 500;
    const loyaltyScore = Math.floor(Math.random() * 100);

    // High-value customers get better loyalty
    const adjustedLoyalty = totalSpend > 40000
      ? Math.min(100, loyaltyScore + 20)
      : loyaltyScore;

    customers.push({
      name: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      phone: faker.phone.number("+91 ##########"),
      preference,
      totalSpend,
      loyaltyScore: adjustedLoyalty,
      city: cities[Math.floor(Math.random() * cities.length)],
      lastOrderDate: faker.date.recent({ days: 180 }),
      tags: totalSpend > 50000 ? ["VIP"] : [],
    });
  }

  await Customer.insertMany(customers);
  console.log("✅ 200 Customers seeded successfully");

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
