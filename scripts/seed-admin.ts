import bcrypt from "bcryptjs";
import "../src/config/env.js";
import { connectToDatabase, disconnectDatabase } from "../src/config/db.js";
import { AdminModel } from "../src/models/index.js";
import { ensureDefaultSiteData } from "../src/services/bootstrap.service.js";

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Shubham Admin";

  if (!email || !password) {
    console.error(
      "ERROR: ADMIN_EMAIL and ADMIN_PASSWORD environment variables must be set before running seed:admin."
    );
    process.exit(1);
  }

  if (password.length < 10) {
    console.error("ERROR: ADMIN_PASSWORD must be at least 10 characters long.");
    process.exit(1);
  }

  await connectToDatabase();
  await ensureDefaultSiteData();

  const passwordHash = await bcrypt.hash(password, 12);
  const existing = await AdminModel.findOne({ email });

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.isActive = true;
    existing.failedLoginAttempts = 0;
    existing.lockUntil = null;
    await existing.save();
    console.log(`Updated existing administrator account: ${email}`);
  } else {
    await AdminModel.create({
      email,
      name,
      passwordHash,
      role: "super_admin",
      isActive: true,
    });
    console.log(`Created initial super_admin account: ${email}`);
  }

  await disconnectDatabase();
}

seedAdmin().catch(async (err) => {
  console.error("Admin seed failed:", err);
  await disconnectDatabase();
  process.exit(1);
});
