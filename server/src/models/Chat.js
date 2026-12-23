import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    visitorId: { type: String, required: true, unique: true, index: true },
    name: { type: String, default: 'Visitor' },
    email: { type: String, default: '' },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    lastMessage: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now, index: true },
    unreadForAdmin: { type: Number, default: 0 },
    unreadForVisitor: { type: Number, default: 0 },
    autoReplied: { type: Boolean, default: false },
    lastAlertAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
    sender: { type: String, enum: ['visitor', 'agent'], required: true },
    text: { type: String, required: true, maxlength: 2000 },
    isAuto: { type: Boolean, default: false },
    // A payment request card sent by the artist inside the private chat (never visible to other visitors)
    payment: {
      type: new mongoose.Schema(
        {
          amount: Number,
          currency: { type: String, default: 'USD' },
          reference: { type: String, default: '' },
          label: { type: String, default: '' },
          method: { type: String, default: '' },
          instructions: { type: String, default: '' },
          url: { type: String, default: '' },
        },
        { _id: false },
      ),
      default: undefined,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

messageSchema.index({ conversation: 1, createdAt: 1 });

export const Conversation = mongoose.model('Conversation', conversationSchema);
export const Message = mongoose.model('Message', messageSchema);

export const serializeMessage = (m) => ({
  id: String(m._id),
  conversationId: String(m.conversation),
  sender: m.sender,
  text: m.text,
  isAuto: m.isAuto,
  payment: m.payment || null,
  createdAt: m.createdAt,
});

export const serializeConversation = (c) => ({
  id: String(c._id),
  visitorId: c.visitorId,
  name: c.name,
  email: c.email,
  status: c.status,
  lastMessage: c.lastMessage,
  lastMessageAt: c.lastMessageAt,
  unreadForAdmin: c.unreadForAdmin,
  unreadForVisitor: c.unreadForVisitor,
});
