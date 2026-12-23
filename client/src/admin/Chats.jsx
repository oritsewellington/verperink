import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCheck,
  CreditCard,
  MessageSquare,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { api, errorMessage } from "../lib/api.js";
import { timeAgo } from "../lib/dates.js";
import { cn } from "../lib/utils.js";
import MessageList from "../components/chat/MessageList.jsx";
import { EmptyState } from "../components/ui/Bits.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import { Input, Select, Textarea } from "../components/ui/Field.jsx";
import { useAdminSocket } from "./AdminSocket.jsx";

const CANNED = [
  "Hi! Thanks for reaching out. How can I help?",
  `Our prices start from $200 for small pieces, $400 medium, $800 large and $1,200 for sleeves and large projects. Every tattoo is quoted individually once the artist has seen your design and placement. Full list: ${window.location.origin}/services#pricing`,
  "Before any payment you will receive a quote confirmation by email with your design, placement, size, artist, appointment date, total price and deposit.",
  `Deposits are flat by size, deducted from your final price, and transferable if you reschedule with 48 hours notice. Full policy: ${window.location.origin}/policy`,
  "Your quote is confirmed. Here is your secure deposit payment link: ",
  "Once you have paid through the link, let us know here and we will confirm your slot. We never ask for gift cards or cryptocurrency.",
  "Your deposit is received and your slot is confirmed. You will receive an email shortly.",
];

const METHODS = [
  "Secure payment link",
  "Zelle",
  "Cash App",
  "Venmo",
  "PayPal",
  "Other",
];

/** Lets the artist send a payment request card into the chat: amount, how to pay, optional secure link. */
function PaymentRequestModal({ open, onClose, onSend }) {
  const [form, setForm] = useState({
    amount: "",
    reference: "",
    label: "Deposit",
    method: METHODS[0],
    instructions: "",
    url: "",
  });
  const [error, setError] = useState("");
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!amount || amount <= 0) return setError("Enter the amount to request.");
    if (!form.url.trim() && !form.instructions.trim())
      return setError("Add a payment link or payment instructions.");
    if (form.url.trim() && !/^https:\/\/\S+$/i.test(form.url.trim()))
      return setError("The link must start with https://");
    setError("");
    onSend({ ...form, amount, reference: form.reference.trim().toUpperCase() });
    setForm((f) => ({
      ...f,
      amount: "",
      reference: "",
      instructions: "",
      url: "",
    }));
  };

  return (
    <Modal open={open} onClose={onClose} title="Request a payment">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-ash">
          The client sees this as a clean payment card in the chat, with a
          safety reminder. Only send it after the quote email.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Amount (USD)"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => set({ amount: e.target.value })}
          />
          <Input
            label="Booking reference"
            placeholder="VI-XXXXXX"
            value={form.reference}
            onChange={(e) => set({ reference: e.target.value })}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="What is it for"
            value={form.label}
            onChange={(e) => set({ label: e.target.value })}
          >
            <option>Deposit</option>
            <option>Balance</option>
            <option>Full payment</option>
          </Select>
          <Select
            label="Pay with"
            value={form.method}
            onChange={(e) => set({ method: e.target.value })}
          >
            {METHODS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </div>
        <Input
          label="Secure payment link (best option)"
          placeholder="https://buy.stripe.com/..."
          hint="Stripe, Square or PayPal links keep your bank details private."
          value={form.url}
          onChange={(e) => set({ url: e.target.value })}
        />
        <Textarea
          label="Instructions (if no link)"
          rows={3}
          placeholder="For example: Send to the Zelle email shown here, and put your booking reference in the note."
          value={form.instructions}
          onChange={(e) => set({ instructions: e.target.value })}
        />
        {error && (
          <p role="alert" className="text-sm text-crimson">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send request</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Chats() {
  const { socket, connected } = useAdminSocket();
  const queryClient = useQueryClient();
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [payOpen, setPayOpen] = useState(false);
  const scroller = useRef(null);
  const activeRef = useRef(null);
  const typingTimer = useRef(null);
  activeRef.current = activeId;

  const { data: conversations = [] } = useQuery({
    queryKey: ["admin", "conversations"],
    queryFn: async () => (await api.get("/chat/conversations")).data.items,
  });
  const active = conversations.find((c) => c.id === activeId);

  const upsertConversation = useCallback(
    (conversation) =>
      queryClient.setQueryData(["admin", "conversations"], (list = []) =>
        [conversation, ...list.filter((c) => c.id !== conversation.id)].sort(
          (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt),
        ),
      ),
    [queryClient],
  );

  // Live events
  useEffect(() => {
    if (!socket) return undefined;
    const onMessage = ({ message, conversation }) => {
      upsertConversation(conversation);
      if (message.conversationId === activeRef.current) {
        setMessages((list) =>
          list.some((m) => m.id === message.id) ? list : [...list, message],
        );
        setTyping(false);
        if (message.sender === "visitor")
          socket.emit("admin:read", { conversationId: message.conversationId });
      }
    };
    const onConversation = ({ conversation }) =>
      upsertConversation(conversation);
    const onTyping = ({ conversationId, typing: t }) => {
      if (conversationId !== activeRef.current) return;
      setTyping(t);
      clearTimeout(typingTimer.current);
      if (t) typingTimer.current = setTimeout(() => setTyping(false), 5000);
    };
    socket.on("chat:message", onMessage);
    socket.on("chat:conversation", onConversation);
    socket.on("chat:typing", onTyping);
    return () => {
      socket.off("chat:message", onMessage);
      socket.off("chat:conversation", onConversation);
      socket.off("chat:typing", onTyping);
    };
  }, [socket, upsertConversation]);

  // Refresh the list after a reconnect so nothing is missed
  useEffect(() => {
    if (connected)
      queryClient.invalidateQueries({ queryKey: ["admin", "conversations"] });
  }, [connected, queryClient]);

  const open = async (id) => {
    setActiveId(id);
    setMessages([]);
    setTyping(false);
    try {
      const { data } = await api.get(`/chat/conversations/${id}/messages`);
      if (activeRef.current === id) setMessages(data.items);
      socket?.emit("admin:read", { conversationId: id });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  useLayoutEffect(() => {
    if (scroller.current)
      scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [messages, typing, activeId]);

  const send = (text = draft) => {
    const clean = text.trim();
    if (!clean || !active || !socket) return;
    const clientId = `tmp-${Date.now()}`;
    setMessages((l) => [
      ...l,
      {
        id: clientId,
        sender: "agent",
        text: clean,
        createdAt: new Date().toISOString(),
        status: "sending",
      },
    ]);
    setDraft("");
    socket
      .timeout(10000)
      .emit(
        "admin:message",
        { conversationId: active.id, text: clean, clientId },
        (err, res) => {
          if (err || !res?.ok) {
            setMessages((l) =>
              l.map((m) =>
                m.id === clientId ? { ...m, status: "failed" } : m,
              ),
            );
            return;
          }
          // The server also broadcasts this message to admins; swap the temp bubble for the real one without duplicating.
          setMessages((l) => {
            const without = l.filter((m) => m.id !== clientId);
            return without.some((m) => m.id === res.message.id)
              ? without
              : [...without, res.message];
          });
        },
      );
  };

  const sendPayment = (payment) => {
    if (!active || !socket) return;
    socket
      .timeout(10000)
      .emit(
        "admin:message",
        { conversationId: active.id, payment },
        (err, res) => {
          if (err || !res?.ok)
            return toast.error(
              res?.error || "Could not send the payment request.",
            );
          setMessages((l) =>
            l.some((m) => m.id === res.message.id) ? l : [...l, res.message],
          );
          setPayOpen(false);
          toast.success("Payment request sent");
        },
      );
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const onChange = (e) => {
    setDraft(e.target.value);
    if (active) {
      socket?.emit("admin:typing", {
        visitorId: active.visitorId,
        typing: true,
      });
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(
        () =>
          socket?.emit("admin:typing", {
            visitorId: active.visitorId,
            typing: false,
          }),
        2500,
      );
    }
  };

  const toggleStatus = async () => {
    const status = active.status === "open" ? "closed" : "open";
    const { data } = await api.patch(`/chat/conversations/${active.id}`, {
      status,
    });
    upsertConversation(data.item);
  };

  const remove = async () => {
    if (!window.confirm("Delete this conversation and all of its messages?"))
      return;
    await api.delete(`/chat/conversations/${active.id}`);
    queryClient.setQueryData(["admin", "conversations"], (l = []) =>
      l.filter((c) => c.id !== active.id),
    );
    setActiveId(null);
  };

  return (
    <div className="mx-auto min-w-0 max-w-6xl">
      <div className="mb-5 flex items-center justify-between">
        <h1 className="text-4xl sm:text-5xl">Live chat</h1>
        <span
          className={cn(
            "flex items-center gap-2 text-xs",
            connected ? "text-emerald-400" : "text-ash",
          )}
        >
          <span
            className={cn(
              "size-2 rounded-full",
              connected ? "bg-emerald-400" : "bg-ash",
            )}
          />
          {connected ? "You appear online to visitors" : "Connecting..."}
        </span>
      </div>

      <div className="card grid h-[calc(100dvh-11rem)] min-h-[460px] grid-cols-[minmax(0,1fr)] overflow-hidden lg:h-[calc(100dvh-13rem)] lg:grid-cols-[330px_minmax(0,1fr)]">
        {/* Conversation list */}
        <div
          className={cn(
            "overflow-y-auto border-smoke lg:border-r",
            active && "max-lg:hidden",
          )}
        >
          {conversations.length === 0 ? (
            <div className="p-4">
              <EmptyState
                icon={MessageSquare}
                title="No chats yet"
                text="When a visitor writes in the chat widget, it shows up here instantly."
              />
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.id}
                onClick={() => open(c.id)}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-smoke/70 px-4 py-3.5 text-left transition-colors hover:bg-smoke/30",
                  c.id === activeId && "bg-smoke/50",
                )}
              >
                <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-crimson/20 font-display text-lg text-crimson">
                  {c.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        c.unreadForAdmin
                          ? "font-semibold text-bone"
                          : "text-bone/90",
                      )}
                    >
                      {c.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-ash">
                      {timeAgo(c.lastMessageAt)}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-ash">
                      {c.lastMessage}
                    </span>
                    {c.unreadForAdmin > 0 && (
                      <span className="rounded-full bg-gold px-1.5 text-[11px] font-semibold text-ink">
                        {c.unreadForAdmin}
                      </span>
                    )}
                  </span>
                  {c.status === "closed" && (
                    <span className="text-[11px] text-ash">Closed</span>
                  )}
                </span>
              </button>
            ))
          )}
        </div>

        {/* Thread */}
        <div
          className={cn(
            "flex min-h-0 min-w-0 flex-col",
            !active && "max-lg:hidden",
          )}
        >
          {!active ? (
            <div className="flex flex-1 items-center justify-center text-sm text-ash">
              Select a conversation
            </div>
          ) : (
            <>
              <header className="flex items-center gap-2 border-b border-smoke px-3 py-3 sm:gap-3 sm:px-4">
                <button
                  onClick={() => setActiveId(null)}
                  className="shrink-0 rounded-full p-2 hover:bg-smoke lg:hidden"
                  aria-label="Back to list"
                >
                  <ArrowLeft className="size-5" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{active.name}</p>
                  <p className="truncate text-xs text-ash">
                    {active.email || "No email left"}
                  </p>
                </div>
                <button
                  onClick={() => setPayOpen(true)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full bg-crimson p-2 text-xs font-medium text-white hover:bg-crimson-dark sm:px-3 sm:py-1.5"
                  aria-label="Request payment"
                >
                  <CreditCard className="size-4 sm:size-3.5" />{" "}
                  <span className="max-sm:hidden">Request payment</span>
                </button>
                <button
                  onClick={toggleStatus}
                  className="flex shrink-0 items-center gap-1.5 rounded-full border border-smoke p-2 text-xs hover:border-gold hover:text-gold sm:px-3 sm:py-1.5"
                  aria-label={
                    active.status === "open" ? "Close chat" : "Reopen chat"
                  }
                >
                  <CheckCheck className="size-4 sm:size-3.5" />{" "}
                  <span className="max-sm:hidden">
                    {active.status === "open" ? "Close" : "Reopen"}
                  </span>
                </button>
                <button
                  onClick={remove}
                  aria-label="Delete conversation"
                  className="shrink-0 rounded-full p-2 text-ash hover:bg-smoke hover:text-crimson"
                >
                  <Trash2 className="size-4" />
                </button>
              </header>

              <div
                ref={scroller}
                className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 sm:px-4"
              >
                <MessageList
                  messages={messages}
                  own="agent"
                  typing={typing}
                  onRetry={(m) => {
                    setMessages((l) => l.filter((x) => x.id !== m.id));
                    send(m.text);
                  }}
                />
              </div>

              <div className="shrink-0 border-t border-smoke p-3">
                <div className="-mx-1 mb-2 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
                  {CANNED.map((t) => (
                    <button
                      key={t}
                      onClick={() => setDraft(t)}
                      className="shrink-0 rounded-full border border-smoke px-3 py-1 text-xs text-ash hover:border-gold hover:text-gold"
                    >
                      {t.length > 34 ? `${t.slice(0, 34)}...` : t}
                    </button>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                  className="flex items-end gap-2"
                >
                  <textarea
                    value={draft}
                    onChange={onChange}
                    onKeyDown={onKeyDown}
                    rows={1}
                    maxLength={2000}
                    placeholder="Write a reply..."
                    className="min-h-11 min-w-0 flex-1 resize-none rounded-2xl border border-smoke bg-ink/60 px-4 py-2.5 text-[15px] placeholder:text-ash/60 focus:border-gold focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || !connected}
                    aria-label="Send"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-crimson text-white hover:bg-crimson-dark disabled:bg-smoke disabled:text-ash"
                  >
                    <Send className="size-[18px]" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
      <PaymentRequestModal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        onSend={sendPayment}
      />
    </div>
  );
}
