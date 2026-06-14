require("dotenv").config();

console.log("--- startup test ---");
console.log("MONGO_URI:", process.env.MONGO_URI ? process.env.MONGO_URI.slice(0, 30) + "..." : "MISSING");
console.log("OPENROUTER_API_KEY:", process.env.OPENROUTER_API_KEY ? "SET" : "MISSING");

// Test 1: require all modules
try { require("./models/Campaign"); console.log("✅ Campaign model OK"); } catch(e) { console.log("❌ Campaign:", e.message); }
try { require("./models/Customer"); console.log("✅ Customer model OK"); } catch(e) { console.log("❌ Customer:", e.message); }
try { require("./models/Communication"); console.log("✅ Communication model OK"); } catch(e) { console.log("❌ Communication:", e.message); }
try { require("./routes/campaignRoutes"); console.log("✅ campaignRoutes OK"); } catch(e) { console.log("❌ campaignRoutes:", e.message); }
try { require("./routes/customerRoutes"); console.log("✅ customerRoutes OK"); } catch(e) { console.log("❌ customerRoutes:", e.message); }
try { require("./routes/analyticsRoutes"); console.log("✅ analyticsRoutes OK"); } catch(e) { console.log("❌ analyticsRoutes:", e.message); }
try { require("./routes/aiRoutes"); console.log("✅ aiRoutes OK"); } catch(e) { console.log("❌ aiRoutes:", e.message); }
try { require("./routes/receiptRoutes"); console.log("✅ receiptRoutes OK"); } catch(e) { console.log("❌ receiptRoutes:", e.message); }

// Test 2: MongoDB connect
const mongoose = require("mongoose");
console.log("\nConnecting to MongoDB...");
mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(() => {
    console.log("✅ MongoDB connected!");
    process.exit(0);
  })
  .catch(err => {
    console.log("❌ MongoDB error:", err.message);
    process.exit(1);
  });
