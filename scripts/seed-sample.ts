import "../src/config/env.js";
import { connectToDatabase, disconnectDatabase } from "../src/config/db.js";
import { LinkModel, SocialLinkModel } from "../src/models/index.js";
import { ensureDefaultSiteData } from "../src/services/bootstrap.service.js";

async function seedSample() {
  await connectToDatabase();
  await ensureDefaultSiteData();

  const existingLinks = await LinkModel.countDocuments();
  if (existingLinks === 0) {
    await LinkModel.insertMany([
      {
        title: "[Sample] National Career Service Portal",
        url: "https://www.ncs.gov.in/",
        description: "Official Government of India career & internship discovery portal.",
        buttonLabel: "Visit Portal",
        isActive: true,
        isFeatured: true,
        isPinned: true,
        displayOrder: 0,
      },
      {
        title: "[Sample] Google Cloud Skills Boost",
        url: "https://www.cloudskillsboost.google/",
        description: "Hands-on cloud computing labs and skill badges.",
        buttonLabel: "Start Learning",
        isActive: true,
        isFeatured: false,
        isPinned: false,
        displayOrder: 1,
      },
    ]);
    console.log("Inserted sample links.");
  }

  const existingSocial = await SocialLinkModel.countDocuments();
  if (existingSocial === 0) {
    await SocialLinkModel.insertMany([
      {
        platform: "instagram",
        label: "Instagram",
        url: "https://instagram.com/shubhamupgrade",
        icon: "Instagram",
        isActive: true,
        displayOrder: 0,
      },
      {
        platform: "youtube",
        label: "YouTube",
        url: "https://youtube.com/@shubhamupgrade",
        icon: "Youtube",
        isActive: true,
        displayOrder: 1,
      },
    ]);
    console.log("Inserted sample social links.");
  }

  await disconnectDatabase();
}

seedSample().catch((err) => {
  console.error("Sample seed failed:", err);
  process.exit(1);
});
