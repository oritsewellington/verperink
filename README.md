# Vesper Ink: tattoo artist website

MERN app: React 19 + Vite + Tailwind v4 + React Router (client), Express 5 + MongoDB + Socket.io (server).
"Vesper Ink" is a placeholder brand name. Change it in `client/src/lib/brand.js`, `client/index.html` and `BRAND_NAME` in `server/.env`.

## What is included

- Public site: Home, Gallery (filters, infinite load, lightbox), Piece detail, About, Services and pricing, Aftercare, Contact, Booking, Confirmation, 404
- **Booking**: 4 steps (service, date and time, details, review). Calendar shows only days with real open slots. Times are shown in the *client's* timezone, the studio works in its own. Double-booking is blocked on the server (re-check plus a unique database index).
- **Live chat** (custom, Socket.io): persisted history per visitor, typing indicator, online/away status, automatic away reply, unread badge and sound, retry on failure, email alert to the artist when nobody is online.
- **Admin dashboard** (`/admin`): overview, bookings (confirm, decline, reschedule, deposit received, notes), live chat inbox, gallery upload, services, working hours and days off, reviews approval.
- Emails via **Brevo SMTP** (booking received, new booking alert, status changes, contact form, chat alert).
- No payments are taken on the site. The artist pastes a secure hosted payment link (Stripe, Square or PayPal) into the quote panel, so bank details stay private. Gift cards and crypto are never accepted, and the site says so.
- Reviews: clients submit, the artist approves before they appear. Instagram is not used.

## Run it locally

You need Node 20+ and a MongoDB (local, or a free MongoDB Atlas connection string).

```bash
npm run install:all

cp server/.env.example server/.env      # then edit it (MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD)
cp client/.env.example client/.env

npm run seed          # creates the admin login, settings and starter services
# npm run seed:demo   # same, plus placeholder gallery images and 3 sample reviews (demo only)

npm run dev           # API on :5000, website on http://localhost:5173
```

Admin login: `http://localhost:5173/admin` with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `server/.env`. Change the password afterwards.

Run the booking-logic tests with `npm test` (timezones, buffers, daily cap, notice window).

## Pricing, deposits and the quote step

- Price list, deposit amounts and policy wording live in `client/src/content.js` (edit the numbers there). Bookable services and their default deposits are in Admin > Services.
- Flow: client books > artist reviews > artist sends a **Quote confirmation** (Admin > Bookings > open a booking) listing design, placement, size, artist, date, total price and deposit > only then does the client get the secure payment link (by email, confirmation page or live chat) > mark "deposit received" > confirm the booking.
- Deposit policy (flat by size, deducted from the price, transferable once with 48h notice, refundable only if the artist cancels) is a sensible industry default shown at `/policy`. The artist should confirm it matches how they actually work.
- Already seeded with the old sample services? Run `npm run seed -- --reset-services` to replace them with the current list.

## First things to set up in the dashboard

1. **Schedule**: artist name, studio timezone, working hours, rest time between sessions, minimum notice, studio email, phone, address.
2. **Services**: edit durations and prices (duration decides which time slots exist).
3. **Gallery**: upload real work and star the best pieces to feature them on the home page.
4. Delete the sample reviews (if you used `seed:demo`).
5. Optional: put the artist's portrait at `client/public/artist.jpg` for the About page.

## Email (Brevo SMTP)

1. In Brevo go to SMTP & API > SMTP and create an SMTP key.
2. In `server/.env` set `SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=2525` (or 587), `SMTP_USER` (the login shown in Brevo), `SMTP_PASS` (the SMTP key), and `ARTIST_EMAIL`.
3. Set `MAIL_FROM="Your Studio <you@yourdomain.com>"` to an address you have **verified as a sender in Brevo**. Brevo rejects or spam-folders mail from unverified senders, and the `...@smtp-brevo.com` login address cannot be used as the sender.
4. Start the server: it prints `[email] SMTP login OK` when the credentials work. Until SMTP is set, emails are just logged in the console (nothing breaks).
5. Keep the SMTP key only in `.env` (never commit it). Brevo's free plan has a daily sending limit.

## Image storage

Without Cloudinary keys, uploads are saved in `server/uploads` (fine for development, but most hosts wipe that folder on every deploy). For production create a free Cloudinary account and set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

## Deploying

| Part | Where | Notes |
|---|---|---|
| Database | MongoDB Atlas | Put the connection string in `MONGODB_URI` |
| API + chat | Render, Railway or Fly (needs a *long-running* server for WebSockets, not serverless) | Start command `npm start`, root directory `server`. Set `NODE_ENV=production`, a long random `JWT_SECRET`, `CLIENT_URL=https://yourdomain.com` |
| Website | Vercel or Netlify | Root directory `client`, build `npm run build`, output `dist`. Set `VITE_API_URL=https://your-api-host` and `VITE_SITE_URL=https://yourdomain.com`. Rewrite files for the router are already included |

Run `npm run seed` once against the production database (use the host's shell) to create the admin user.

Cookies: in production the login cookie is `Secure` + `SameSite=None` so the website and API can be on different domains. Both must be served over HTTPS.

## Project layout

```
client/src
  admin/        dashboard pages
  components/   ui kit, layout, chat widget, booking steps, gallery, home sections
  pages/        public pages
  lib/          api, dates (all date formats live here), socket, brand
  content.js    editable site copy (FAQ, process, aftercare text)
server/src
  models/ routes/ services/ (slots, availability, email, upload) chat/ (socket handlers)
```

## Notes

- Forms use React Hook Form + Zod. To add a field: add it to the `z.object({...})` and drop in `<Input {...register('name')} error={errors.name} />`.
- Date format is set in one file, `client/src/lib/dates.js`.
- Colors and fonts are tokens at the top of `client/src/index.css`.

## Payments in the live chat

In Admin > Live chat, open a conversation and press **Request payment**. Enter the amount, booking reference, and either a secure payment link (Stripe, Square or PayPal) or step-by-step instructions (for example Zelle). The client sees a clear payment card with a safety reminder and an "I've paid" button that notifies you. Do this only after the quote email. Gift cards and crypto are never accepted.

## Legal pages

Terms (`/terms`) and Privacy (`/privacy`) text lives in `client/src/legal.js`. It is a solid starting draft, but please have a lawyer in the studio's state review it before launch.
