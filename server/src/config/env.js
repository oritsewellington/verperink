import "dotenv/config";

const isProd = process.env.NODE_ENV === "production";

// CLIENT_URL may hold several origins separated by commas (e.g. production + preview)
const clientUrls = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim().replace(/\/$/, ""))
  .filter(Boolean);

// Official name is MONGODB_URI. MONGO_URI and MONGODB_URL are accepted too, because they are common spellings.
const mongoUri =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  process.env.MONGODB_URL ||
  "";

if (isProd && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in production");
}
if (isProd && !mongoUri) {
  throw new Error("MONGODB_URI must be set in production");
}

export const env = {
  isProd,
  port: Number(process.env.PORT) || 5000,
  mongoUri: mongoUri || "mongodb://127.0.0.1:27017/vesper-ink",
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-change-me",
  clientUrls,
  clientUrl: clientUrls[0],
  serverUrl: (
    process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`
  ).replace(/\/$/, ""),
  brandName: process.env.BRAND_NAME || "Ink & Oath",
  adminEmail: process.env.ADMIN_EMAIL || "artist@example.com",
  adminPassword: process.env.ADMIN_PASSWORD || "ChangeThisPassword123",
  smtp: {
    host: process.env.SMTP_HOST || "",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
  // Brevo only sends from a sender you verified in your Brevo account
  mailFrom: process.env.MAIL_FROM || "Ink & Oath <hello@example.com>",
  artistEmail:
    process.env.ARTIST_EMAIL || process.env.ADMIN_EMAIL || "artist@example.com",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || "",
  },
};
