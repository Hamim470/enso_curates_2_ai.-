/**
 * Non-production development seed data matching docs/SAMPLE_DATA_CONVENTION.md.
 * Every record carries `isDemo: true` and is explicitly excluded from real sales rankings.
 *
 * Run only in local development:
 *   NODE_ENV=development node src/scripts/seedDemoCatalog.js
 */
import "dotenv/config";
import mongoose from "mongoose";
import { Category } from "../models/Category.js";
import { Collection } from "../models/Collection.js";
import { Product } from "../models/Product.js";

if (process.env.NODE_ENV === "production") {
  process.stderr.write("Refusing to run demo catalog seed in production.\n");
  process.exit(1);
}

const DEMO_COLLECTIONS = [
  { slug: "offers", title: "Offers/Discount", titleBn: "অফার/ছাড়", description: "Sample offer fixtures for local development.", group: "primary", displayOrder: 1, status: "published", isDemo: true },
  { slug: "trending", title: "Trending", titleBn: "ট্রেন্ডিং", description: "Sample trending fixtures for local development.", group: "primary", displayOrder: 2, status: "published", isDemo: true },
  { slug: "infant", title: "Infant", titleBn: "নবজাতক", description: "Sample infant essentials for local development.", group: "primary", displayOrder: 3, status: "published", isDemo: true },
  { slug: "baby", title: "Baby", titleBn: "শিশু", description: "Sample baby essentials for local development.", group: "primary", displayOrder: 4, status: "published", isDemo: true },
  { slug: "boys", title: "Boys", titleBn: "ছেলে শিশু", description: "Sample boys collection fixtures for local development.", group: "primary", displayOrder: 5, status: "published", isDemo: true },
  { slug: "girls", title: "Girls", titleBn: "মেয়ে শিশু", description: "Sample girls collection fixtures for local development.", group: "primary", displayOrder: 6, status: "published", isDemo: true },
  { slug: "special-child", title: "Special Child", titleBn: "বিশেষ চাহিদা", description: "Sample supportive developmental fixtures.", group: "primary", displayOrder: 7, status: "published", isDemo: true },
  { slug: "bags-and-accessories", title: "Bags & Accessories", titleBn: "ব্যাগ ও এক্সেসরিজ", description: "Sample family bags and carry essentials.", group: "products", displayOrder: 8, status: "published", isDemo: true },
  { slug: "lifestyle", title: "Lifestyle", titleBn: "লাইফস্টাইল", description: "Sample home and outing lifestyle essentials.", group: "products", displayOrder: 9, status: "published", isDemo: true },
];

const DEMO_CATEGORIES = [
  { slug: "swaddles-bedding", name: "Swaddles & Bedding", status: "published", isDemo: true },
  { slug: "play-comfort", name: "Play & Comfort", status: "published", isDemo: true },
  { slug: "childrenswear", name: "Childrenswear", status: "published", isDemo: true },
  { slug: "bags-carry", name: "Bags & Carry", status: "published", isDemo: true },
  { slug: "sensory-learning", name: "Sensory & Learning", status: "published", isDemo: true },
];

const DEMO_PRODUCTS = [
  {
    slug: "demo-organic-muslin-swaddle-set",
    name: "DEMO: Organic Muslin Swaddle Set",
    nameBn: "ডেমো: অর্গানিক মসলিন সোয়াডল সেট",
    shortDescription: "Breathable two-piece cotton muslin wrap set for early months.",
    priceBdt: 1450,
    compareAtPriceBdt: 1650,
    categorySlug: "swaddles-bedding",
    categoryName: "Swaddles & Bedding",
    collections: ["infant", "trending", "offers"],
    images: [],
    stockQuantity: 10,
    isAvailable: true,
    status: "published",
    publishedAt: new Date("2026-12-10T00:00:00Z"),
    isCuratedBestSeller: true,
    offerLabel: "Sample Offer",
    catalogSource: "owner_original",
    sourceReference: "local-demo-fixture",
    sourceAuthorized: true,
    approvedByAdminId: "demo-admin",
    approvedAt: new Date("2026-12-10T00:00:00Z"),
    isDemo: true,
  },
  {
    slug: "demo-beechwood-rattle-comfort-set",
    name: "DEMO: Beechwood Rattle & Knit Bunny",
    nameBn: "ডেমো: বিচউড র‍্যাটল ও নিট বানি",
    shortDescription: "Smooth natural wood ring paired with a soft knitted cotton comforter.",
    priceBdt: 1180,
    categorySlug: "play-comfort",
    categoryName: "Play & Comfort",
    collections: ["baby", "infant", "lifestyle", "trending"],
    images: [],
    stockQuantity: 8,
    isAvailable: true,
    status: "published",
    publishedAt: new Date("2026-12-08T00:00:00Z"),
    isCuratedBestSeller: true,
    catalogSource: "owner_original",
    sourceReference: "local-demo-fixture",
    sourceAuthorized: true,
    approvedByAdminId: "demo-admin",
    approvedAt: new Date("2026-12-08T00:00:00Z"),
    isDemo: true,
  },
];

async function run() {
  if (!process.env.MONGODB_URI) {
    process.stderr.write("MONGODB_URI is required to run seedDemoCatalog.\n");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  for (const col of DEMO_COLLECTIONS) {
    await Collection.updateOne({ slug: col.slug }, { $set: col }, { upsert: true });
  }
  for (const cat of DEMO_CATEGORIES) {
    await Category.updateOne({ slug: cat.slug }, { $set: cat }, { upsert: true });
  }
  for (const prod of DEMO_PRODUCTS) {
    await Product.updateOne({ slug: prod.slug }, { $set: prod }, { upsert: true });
  }
  await mongoose.disconnect();
  process.stdout.write("Demo catalog fixtures inserted (isDemo: true).\n");
}

run().catch((err) => {
  process.stderr.write(`Seed failed: ${err.message}\n`);
  process.exit(1);
});
