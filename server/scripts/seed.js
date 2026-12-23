/**
 * npm run seed              -> admin login, studio settings, starter services
 * npm run seed -- --samples -> also adds placeholder gallery pieces + sample reviews (demo only)
 */
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { env } from "../src/config/env.js";
import { User } from "../src/models/User.js";
import { Settings } from "../src/models/Settings.js";
import { Service } from "../src/models/Service.js";
import { GalleryItem } from "../src/models/GalleryItem.js";
import { Testimonial } from "../src/models/Testimonial.js";

const withSamples = process.argv.includes("--samples");

// Deposits are flat amounts by size (about 25% to 50% of the starting price). The artist can change them
// in Admin > Services, and set a different deposit per booking when sending the quote.
const services = [
  {
    title: "Free Consultation",
    description:
      "A relaxed 30-minute chat about your idea, placement and sizing. In person or by video call, wherever you are in the world.",
    durationMinutes: 30,
    startingPrice: 0,
    deposit: 0,
    order: 1,
  },
  {
    title: "Small & Simple Tattoo",
    description:
      "Small designs, lettering and fine-line pieces up to about 8 cm. Perfect for a first tattoo.",
    durationMinutes: 120,
    startingPrice: 200,
    deposit: 100,
    order: 2,
  },
  {
    title: "Medium Tattoo",
    description: "Custom designs, realism and portraits, roughly 8 to 15 cm.",
    durationMinutes: 180,
    startingPrice: 400,
    deposit: 150,
    order: 3,
  },
  {
    title: "Large Tattoo",
    description:
      "Large custom and realism pieces, detailed back or chest work, roughly 15 to 30 cm.",
    durationMinutes: 300,
    startingPrice: 800,
    deposit: 250,
    order: 4,
  },
  {
    title: "Sleeve & Large-Scale Project",
    description:
      "Half and full sleeves, back and chest pieces, Japanese-style work. Large projects are planned over several sessions.",
    durationMinutes: 420,
    startingPrice: 1200,
    deposit: 300,
    order: 5,
  },
];

const styles = [
  "realism",
  "blackwork",
  "fine-line",
  "traditional",
  "japanese",
  "geometric",
  "lettering",
  "neo-traditional",
  "watercolor",
  "blackwork",
  "fine-line",
  "realism",
];
const titles = [
  "Moth and Moon",
  "Serpent Study",
  "Fine Line Botanical",
  "Anchor and Rose",
  "Koi Rising",
  "Sacred Geometry",
  "Script Piece",
  "Wolf Portrait",
  "Watercolor Bloom",
  "Raven Blackwork",
  "Wildflower Stem",
  "Eye Study",
];
const aspects = [0.75, 1, 0.66, 0.8, 0.7, 1, 1.3, 0.75, 0.9, 0.66, 0.6, 1];

const reviews = [
  {
    name: "Sample Client",
    location: "Austin, TX",
    text: "SAMPLE REVIEW: replace me. The consultation made me feel completely at ease and the final piece is better than I imagined.",
    rating: 5,
  },
  {
    name: "Sample Client",
    location: "Chicago, IL",
    text: "SAMPLE REVIEW: replace me. I flew in for my session and it was worth every mile. Clean studio, calm artist, incredible detail.",
    rating: 5,
  },
  {
    name: "Sample Client",
    location: "Los Angeles, CA",
    text: "SAMPLE REVIEW: replace me. The drawing process was collaborative and the healing went perfectly following the aftercare guide.",
    rating: 5,
  },
];

await mongoose.connect(env.mongoUri);

const email = env.adminEmail.toLowerCase();
if (!(await User.exists({ email }))) {
  await User.create({
    email,
    name: "Artist",
    passwordHash: await bcrypt.hash(env.adminPassword, 12),
  });
  console.log(`Admin created: ${email}`);
} else {
  console.log(`Admin already exists: ${email}`);
}

await Settings.get();
// `npm run seed -- --reset-services` replaces the services with the list above (existing bookings keep their saved titles)
if (process.argv.includes("--reset-services")) {
  await Service.deleteMany({});
  console.log("Removed old services");
}
if (!(await Service.countDocuments())) {
  await Service.insertMany(services);
  console.log(`Added ${services.length} services`);
}

if (withSamples) {
  if (!(await GalleryItem.countDocuments())) {
    await GalleryItem.insertMany(
      titles.map((title, i) => ({
        title,
        description: "Placeholder image. Replace it from Admin > Gallery.",
        imageUrl: `https://picsum.photos/seed/vesper${i + 1}/${Math.round(800 * aspects[i])}/800?grayscale`,
        storage: "external",
        style: styles[i],
        featured: i < 6,
        aspect: aspects[i],
        tags: [styles[i]],
      })),
    );
    console.log("Added placeholder gallery pieces");
  }
  if (!(await Testimonial.countDocuments())) {
    await Testimonial.insertMany(
      reviews.map((r) => ({ ...r, approved: true, source: "admin" })),
    );
    console.log(
      "Added sample reviews (delete them in Admin > Reviews before launch)",
    );
  }
}

await mongoose.disconnect();
console.log("Seed complete.");
