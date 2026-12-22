
const mongoose = require("mongoose");
const Admin    = require("./models/Admin");
require("dotenv").config();

const seedAdmin = async () => {
  try {
    const { MONGO_URI, ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!MONGO_URI || !ADMIN_PASSWORD) {
      throw new Error("MONGO_URI and ADMIN_PASSWORD must be set (see .env.example)");
    }

    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected");

    await Admin.deleteMany({});

    await Admin.create({
      username: ADMIN_USERNAME || "admin",
      password: ADMIN_PASSWORD,
    });

    console.log("✅ Admin created!");
    console.log("   Username:", ADMIN_USERNAME || "admin");

    process.exit(0);
  } catch (err) {
    console.error("❌ Error:", err.message);
    process.exit(1);
  }
};

seedAdmin();
