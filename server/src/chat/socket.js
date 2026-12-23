import mongoose from "mongoose";
import { z } from "zod";
import {
  Conversation,
  Message,
  serializeConversation,
  serializeMessage,
} from "../models/Chat.js";
import { User } from "../models/User.js";
import { verifyToken } from "../middleware/auth.js";
import { sendChatAlert } from "../services/email.js";

const VISITOR_ID = /^[A-Za-z0-9_-]{8,64}$/;
const ALERT_COOLDOWN_MS = 30 * 60 * 1000;
const AUTO_REPLY =
  "Thanks for reaching out! We're away from the chat right now, but your message is saved and we'll reply here as soon as we're back. You can also leave your email and we'll write to you.";

const paymentSchema = z.object({
  amount: z.coerce.number().positive().max(100000),
  reference: z.string().trim().max(20).default(""),
  label: z.string().trim().max(120).default(""),
  method: z.string().trim().max(40).default(""),
  instructions: z.string().trim().max(600).default(""),
  url: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^https:\/\/[^\s]+$/i.test(v),
      "Use a secure https:// link.",
    )
    .default(""),
});

const cleanName = (v) =>
  String(v || "")
    .trim()
    .slice(0, 60);
const cleanEmail = (v) => {
  const s = String(v || "")
    .trim()
    .slice(0, 120);
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? s : "";
};

function cookieToken(header = "") {
  const match = /(?:^|;\s*)token=([^;]+)/.exec(header);
  return match ? decodeURIComponent(match[1]) : null;
}

/** Allows `max` events per `windowMs`. */
function makeLimiter(max, windowMs) {
  let stamps = [];
  return () => {
    const now = Date.now();
    stamps = stamps.filter((t) => now - t < windowMs);
    if (stamps.length >= max) return false;
    stamps.push(now);
    return true;
  };
}

/** Wraps a socket handler so a thrown error never crashes the server and always answers the ack. */
const safe =
  (fn) =>
  async (...args) => {
    const ack = typeof args.at(-1) === "function" ? args.at(-1) : null;
    try {
      await fn(...args);
    } catch (err) {
      console.error("[chat] handler error:", err.message);
      ack?.({ ok: false, error: "Something went wrong. Please try again." });
    }
  };

export function initChat(io) {
  const agentOnline = () =>
    (io.sockets.adapter.rooms.get("admins")?.size || 0) > 0;
  const broadcastPresence = () =>
    io.to("visitors").emit("chat:presence", { agentOnline: agentOnline() });

  io.use(async (socket, next) => {
    try {
      const auth = socket.handshake.auth || {};
      if (auth.role === "admin") {
        const token =
          cookieToken(socket.handshake.headers.cookie) || auth.token;
        const payload = token && verifyToken(token);
        if (!payload || !(await User.exists({ _id: payload.sub })))
          return next(new Error("unauthorized"));
        socket.data.role = "admin";
        return next();
      }
      if (!VISITOR_ID.test(auth.visitorId || ""))
        return next(new Error("invalid visitor"));
      socket.data.role = "visitor";
      socket.data.visitorId = auth.visitorId;
      return next();
    } catch {
      return next(new Error("auth failed"));
    }
  });

  io.on("connection", (socket) => {
    if (socket.data.role === "admin")
      registerAdmin(io, socket, { broadcastPresence });
    else registerVisitor(io, socket, { agentOnline });
  });
}

/* ------------------------------------------------------------------ */
/* Visitor                                                            */
/* ------------------------------------------------------------------ */
function registerVisitor(io, socket, { agentOnline }) {
  const { visitorId } = socket.data;
  const allow = makeLimiter(10, 15_000);
  const room = `v:${visitorId}`;
  socket.join(["visitors", room]);
  socket.emit("chat:presence", { agentOnline: agentOnline() });

  socket.on(
    "chat:join",
    safe(async (_payload, ack) => {
      const convo = await Conversation.findOne({ visitorId });
      let messages = [];
      if (convo) {
        socket.data.convoId = String(convo._id);
        messages = await Message.find({ conversation: convo._id })
          .sort({ createdAt: -1 })
          .limit(100)
          .lean();
        messages.reverse();
      }
      ack?.({
        ok: true,
        conversation: convo ? serializeConversation(convo) : null,
        messages: messages.map(serializeMessage),
        agentOnline: agentOnline(),
      });
    }),
  );

  socket.on(
    "chat:message",
    safe(async (payload, ack) => {
      if (!allow())
        return ack?.({
          ok: false,
          error: "You are sending messages too quickly.",
        });
      const text = String(payload?.text || "")
        .trim()
        .slice(0, 2000);
      if (!text) return ack?.({ ok: false, error: "Write a message first." });

      let convo = await Conversation.findOne({ visitorId });
      if (!convo) convo = new Conversation({ visitorId });
      const name = cleanName(payload?.name);
      const email = cleanEmail(payload?.email);
      if (name) convo.name = name;
      if (email) convo.email = email;
      convo.status = "open";
      convo.lastMessage = text.slice(0, 140);
      convo.lastMessageAt = new Date();
      convo.unreadForAdmin += 1;

      const online = agentOnline();
      const shouldAlert =
        !online &&
        (!convo.lastAlertAt ||
          Date.now() - convo.lastAlertAt.getTime() > ALERT_COOLDOWN_MS);
      if (shouldAlert) convo.lastAlertAt = new Date();
      await convo.save();
      socket.data.convoId = String(convo._id);

      const msg = serializeMessage(
        await Message.create({
          conversation: convo._id,
          sender: "visitor",
          text,
        }),
      );
      // Sender gets the ack; their other open tabs and the admins get the live event.
      socket.to(room).emit("chat:message", msg);
      io.to("admins").emit("chat:message", {
        message: msg,
        conversation: serializeConversation(convo),
      });
      ack?.({ ok: true, message: msg, clientId: payload?.clientId });

      if (shouldAlert) sendChatAlert({ name: convo.name, text });
      if (!online && !convo.autoReplied)
        setTimeout(() => autoReply(io, convo._id).catch(() => {}), 900);
    }),
  );

  socket.on("chat:typing", (typing) => {
    if (socket.data.convoId) {
      io.to("admins").emit("chat:typing", {
        conversationId: socket.data.convoId,
        typing: Boolean(typing),
      });
    }
  });

  socket.on(
    "chat:read",
    safe(async () => {
      await Conversation.updateOne({ visitorId }, { unreadForVisitor: 0 });
    }),
  );
}

async function autoReply(io, conversationId) {
  const convo = await Conversation.findById(conversationId);
  if (!convo || convo.autoReplied) return;
  convo.autoReplied = true;
  convo.unreadForVisitor += 1;
  await convo.save();
  const msg = serializeMessage(
    await Message.create({
      conversation: convo._id,
      sender: "agent",
      text: AUTO_REPLY,
      isAuto: true,
    }),
  );
  io.to(`v:${convo.visitorId}`).emit("chat:message", msg);
  io.to("admins").emit("chat:message", {
    message: msg,
    conversation: serializeConversation(convo),
  });
}

/* ------------------------------------------------------------------ */
/* Admin (the artist / support)                                       */
/* ------------------------------------------------------------------ */
function registerAdmin(io, socket, { broadcastPresence }) {
  socket.join("admins");
  broadcastPresence();
  socket.on("disconnect", () => setImmediate(broadcastPresence));

  socket.on(
    "admin:message",
    safe(async (payload, ack) => {
      let payment;
      if (payload?.payment) {
        const parsed = paymentSchema.safeParse(payload.payment);
        if (!parsed.success)
          return ack?.({
            ok: false,
            error:
              parsed.error.issues[0]?.message || "Invalid payment request.",
          });
        payment = parsed.data;
        if (!payment.url && !payment.instructions)
          return ack?.({
            ok: false,
            error: "Add a payment link or instructions.",
          });
      }
      const text = payment
        ? `Payment request: $${payment.amount.toFixed(2)}${payment.reference ? ` for booking ${payment.reference}` : ""}`
        : String(payload?.text || "")
            .trim()
            .slice(0, 2000);
      if (!text || !mongoose.isValidObjectId(payload?.conversationId)) {
        return ack?.({ ok: false, error: "Write a message first." });
      }
      const convo = await Conversation.findById(payload.conversationId);
      if (!convo) return ack?.({ ok: false, error: "Conversation not found." });

      convo.lastMessage = text.slice(0, 140);
      convo.lastMessageAt = new Date();
      convo.unreadForAdmin = 0;
      convo.unreadForVisitor += 1;
      convo.autoReplied = false;
      convo.status = "open";
      await convo.save();

      const msg = serializeMessage(
        await Message.create({
          conversation: convo._id,
          sender: "agent",
          text,
          ...(payment ? { payment } : {}),
        }),
      );
      io.to(`v:${convo.visitorId}`).emit("chat:message", msg);
      io.to("admins").emit("chat:message", {
        message: msg,
        conversation: serializeConversation(convo),
      });
      ack?.({ ok: true, message: msg, clientId: payload?.clientId });
    }),
  );

  socket.on("admin:typing", (payload) => {
    if (VISITOR_ID.test(payload?.visitorId || "")) {
      io.to(`v:${payload.visitorId}`).emit("chat:typing", {
        typing: Boolean(payload.typing),
      });
    }
  });

  socket.on(
    "admin:read",
    safe(async (payload) => {
      if (!mongoose.isValidObjectId(payload?.conversationId)) return;
      const convo = await Conversation.findByIdAndUpdate(
        payload.conversationId,
        { unreadForAdmin: 0 },
        { new: true },
      );
      if (convo)
        io.to("admins").emit("chat:conversation", {
          conversation: serializeConversation(convo),
        });
    }),
  );
}
