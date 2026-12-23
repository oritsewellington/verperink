import nodemailer from 'nodemailer';
import { formatInTimeZone } from 'date-fns-tz';
import { env } from '../config/env.js';
import { escapeHtml as esc } from '../utils/http.js';

const { host, port, user, pass } = env.smtp;
export const emailEnabled = Boolean(host && user && pass);

// Brevo: smtp-relay.brevo.com, port 587 or 2525 (STARTTLS) or 465 (SSL)
const transporter = emailEnabled
  ? nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    })
  : null;

/** Checks the SMTP login once at startup and prints the result. */
export async function verifyEmail() {
  if (!transporter) return;
  try {
    await transporter.verify();
    console.log('[email] SMTP login OK');
  } catch (err) {
    console.error('[email] SMTP login FAILED:', err.message);
  }
}

const FORMAT = "EEEE, d MMMM yyyy 'at' h:mm a (zzz)";
export const formatWhen = (date, tz) => formatInTimeZone(date, tz || 'UTC', FORMAT);

/** Sends an email. Never throws: a mail problem must not break a booking. */
async function send({ to, subject, html, replyTo }) {
  if (!transporter) {
    console.log(`[email:dev] (SMTP not configured) to=${to} subject="${subject}"`);
    return { ok: false, skipped: true };
  }
  try {
    await transporter.sendMail({ from: env.mailFrom, to, subject, html, replyTo });
    return { ok: true };
  } catch (err) {
    console.error('[email] failed:', subject, err.message);
    return { ok: false };
  }
}

function layout({ heading, body, footer = '' }) {
  return `<!doctype html><html><body style="margin:0;background:#0B0B0C;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;color:#F2EDE4;">
  <table role="presentation" align="center" width="100%" style="max-width:560px;margin:0 auto;">
    <tr><td style="padding:0 0 20px;font-size:13px;letter-spacing:4px;text-transform:uppercase;color:#C9A66B;">${esc(env.brandName)}</td></tr>
    <tr><td style="background:#151517;border:1px solid #2A2A2E;border-radius:12px;padding:28px;">
      <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-weight:400;font-size:26px;color:#F2EDE4;">${heading}</h1>
      <div style="font-size:15px;line-height:1.6;color:#D8D3CA;">${body}</div>
    </td></tr>
    <tr><td style="padding:18px 4px;font-size:12px;color:#9A968F;">${footer || `You are receiving this because of a request made on ${esc(env.brandName)}.`}</td></tr>
  </table></body></html>`;
}

const row = (label, value) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#9A968F;vertical-align:top;white-space:nowrap;">${esc(label)}</td><td style="padding:6px 0;color:#F2EDE4;">${value}</td></tr>`;

const summaryTable = (b, tz) =>
  `<table role="presentation" style="margin:16px 0;font-size:14px;">
    ${row('Reference', `<strong>${esc(b.reference)}</strong>`)}
    ${row('Service', esc(b.serviceTitle))}
    ${row('When', esc(formatWhen(b.startAt, tz)))}
    ${row('Placement', esc(b.placement))}
    ${row('Size', esc(b.size))}
  </table>`;

function fmtMoney(amount, currency = 'USD') {
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export function sendQuoteConfirmation(b, settings) {
  const artist = settings.contact?.artistName || env.brandName;
  const pay = esc(settings.paymentInstructions).replace(/\n/g, '<br>');
  return send({
    to: b.client.email,
    subject: `Your quote confirmation (${b.reference})`,
    replyTo: env.artistEmail,
    html: layout({
      heading: 'Your quote confirmation',
      body: `<p>Hi ${esc(b.client.name.split(' ')[0])}, here is everything agreed <strong>before</strong> you make any payment.</p>
      <table role="presentation" style="margin:16px 0;font-size:14px;">
        ${row('Reference', `<strong>${esc(b.reference)}</strong>`)}
        ${row('Agreed design', esc(b.quoteNote || b.description).replace(/\n/g, '<br>'))}
        ${row('Placement', esc(b.placement))}
        ${row('Approx. size', esc(b.size))}
        ${row('Artist', esc(artist))}
        ${row('Appointment', esc(formatWhen(b.startAt, b.clientTimezone)))}
        ${row('Total price', `<strong>${esc(fmtMoney(b.quotedPrice, b.currency))}</strong>`)}
        ${row('Deposit required', `<strong>${esc(fmtMoney(b.depositAmount, b.currency))}</strong> (deducted from the total)`)}
      </table>
      ${b.paymentLink ? `<p><a href="${esc(b.paymentLink)}" style="display:inline-block;background:#C1272D;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:600;">Pay deposit securely</a></p>` : ''}
      <p><strong style="color:#C9A66B;">How to pay the deposit</strong><br>${pay}</p>
      <p style="color:#9A968F;font-size:13px;">For your safety: we never ask for gift cards or cryptocurrency. Only pay using a link sent by the studio in this email or in our live chat on the website.</p>`,
    }),
  });
}

export function sendBookingReceived(b, settings) {
  const pay = esc(settings.paymentInstructions).replace(/\n/g, '<br>');
  return send({
    to: b.client.email,
    subject: `We received your request (${b.reference})`,
    replyTo: env.artistEmail,
    html: layout({
      heading: `Thank you, ${esc(b.client.name.split(' ')[0])}.`,
      body: `<p>Your booking request is in and waiting for the artist to review it. The time below is shown in <strong>your</strong> timezone.</p>
      ${summaryTable(b, b.clientTimezone)}
      <p style="margin-top:20px;"><strong style="color:#C9A66B;">Please do not pay yet</strong><br>The artist will first review your idea and email you a <strong>quote confirmation</strong> with your design, placement, size, artist, appointment date, total price and deposit.</p>
      <p><strong style="color:#C9A66B;">Deposit</strong><br>${pay}</p>
      <p>Keep your reference <strong>${esc(b.reference)}</strong> handy. You will get another email when your booking is confirmed.</p>`,
    }),
  });
}

export function sendBookingToArtist(b, settings) {
  const images = b.referenceImages.length
    ? b.referenceImages
        .map((u) => `<a href="${esc(u.startsWith('http') ? u : env.serverUrl + u)}" style="color:#C9A66B;">View image</a>`)
        .join(' &middot; ')
    : 'None';
  return send({
    to: env.artistEmail,
    subject: `New booking request: ${b.client.name} (${b.reference})`,
    replyTo: b.client.email,
    html: layout({
      heading: 'New booking request',
      body: `${summaryTable(b, settings.timezone)}
      <table role="presentation" style="font-size:14px;">
        ${row('Client', esc(b.client.name))}
        ${row('Email', esc(b.client.email))}
        ${row('Phone', esc(b.client.phone))}
        ${row('From', esc(`${b.client.city}, ${b.client.country}`))}
        ${row('Their time', esc(formatWhen(b.startAt, b.clientTimezone)))}
        ${row('Style', esc(b.style || 'Not specified'))}
        ${row('References', images)}
      </table>
      <p style="margin-top:16px;"><strong>Idea</strong><br>${esc(b.description).replace(/\n/g, '<br>')}</p>
      <p><a href="${esc(env.clientUrl)}/admin/bookings" style="color:#C9A66B;">Open the dashboard</a></p>`,
    }),
  });
}

const STATUS_COPY = {
  confirmed: ['Your booking is confirmed', 'Great news. Your session is confirmed. Please arrive a few minutes early, well rested and hydrated.'],
  declined: ['About your booking request', 'Unfortunately the artist cannot take this booking. You are welcome to pick another date or message us in the live chat.'],
  cancelled: ['Your booking was cancelled', 'This booking has been cancelled. If this is unexpected, message us in the live chat.'],
  completed: ['Thank you for your session', 'It was a pleasure working with you. Please follow the aftercare guide on our website so your tattoo heals beautifully.'],
  rescheduled: ['Your booking was rescheduled', 'The artist has moved your session to a new time (below).'],
};

export function sendBookingStatus(b, kind) {
  const [heading, text] = STATUS_COPY[kind] || ['Booking update', 'Your booking was updated.'];
  return send({
    to: b.client.email,
    subject: `${heading} (${b.reference})`,
    replyTo: env.artistEmail,
    html: layout({
      heading,
      body: `<p>Hi ${esc(b.client.name.split(' ')[0])},</p><p>${text}</p>${summaryTable(b, b.clientTimezone)}`,
    }),
  });
}

export function sendContactToArtist(m) {
  return send({
    to: env.artistEmail,
    subject: `Website message from ${m.name}`,
    replyTo: m.email,
    html: layout({
      heading: m.subject ? esc(m.subject) : 'New message',
      body: `<p><strong>${esc(m.name)}</strong> &lt;${esc(m.email)}&gt;</p><p>${esc(m.message).replace(/\n/g, '<br>')}</p>`,
    }),
  });
}

export function sendChatAlert({ name, text }) {
  return send({
    to: env.artistEmail,
    subject: `New live chat message from ${name}`,
    html: layout({
      heading: 'Someone is chatting with you',
      body: `<p><strong>${esc(name)}</strong> wrote:</p><blockquote style="margin:0;padding-left:12px;border-left:2px solid #C1272D;">${esc(text)}</blockquote>
      <p><a href="${esc(env.clientUrl)}/admin/chats" style="color:#C9A66B;">Reply in the dashboard</a></p>`,
    }),
  });
}
