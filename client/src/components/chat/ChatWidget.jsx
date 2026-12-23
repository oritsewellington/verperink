import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, MessageCircle, PenTool, Send, WifiOff, X } from 'lucide-react';
import { brand } from '../../lib/brand.js';
import { onOpenChat } from '../../lib/chatBus.js';
import { cn, money } from '../../lib/utils.js';
import MessageList from './MessageList.jsx';
import { useVisitorChat } from './useVisitorChat.js';

const QUICK_REPLIES = ['How do I book?', 'How much does a tattoo cost?', 'How do I pay my deposit?', 'Can I bring my own design?'];

function PreChatForm({ onSubmit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setError('Please tell us your name.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError('That email does not look right.');
    onSubmit({ name: name.trim(), email: email.trim() });
  };

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-2xl border border-smoke bg-ink/50 p-4">
      <p className="text-sm text-ash">Before we start, who are we speaking with?</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        autoComplete="name"
        className="h-11 w-full rounded-xl border border-smoke bg-ink px-3.5 text-[15px] text-bone placeholder:text-ash/60 focus:border-gold focus:outline-none"
      />
      <input
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email (optional, so we can reply if you leave)"
        type="email"
        autoComplete="email"
        className="h-11 w-full rounded-xl border border-smoke bg-ink px-3.5 text-[15px] text-bone placeholder:text-ash/60 focus:border-gold focus:outline-none"
      />
      {error && <p className="text-xs text-crimson">{error}</p>}
      <button type="submit" className="h-11 w-full rounded-xl bg-crimson text-sm font-medium text-white hover:bg-crimson-dark">
        Start chat
      </button>
    </form>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const chat = useVisitorChat({ open });
  const scroller = useRef(null);
  const inputRef = useRef(null);
  const lastTyping = useRef(0);
  const stopTyping = useRef(null);

  // Any button on the site can open the chat (optionally with a pre-filled message)
  useEffect(
    () =>
      onOpenChat(({ message }) => {
        setOpen(true);
        if (message) setDraft(message);
      }),
    [],
  );

  // Stay pinned to the newest message
  useLayoutEffect(() => {
    if (open && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight;
  }, [open, chat.messages, chat.agentTyping, chat.profile]);

  // Auto-grow the text box
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [draft, open]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250);
  }, [open, chat.profile]);

  const needsProfile = !chat.profile && chat.messages.length === 0;

  const submit = (text = draft) => {
    if (!text.trim()) return;
    chat.send(text);
    chat.sendTyping(false);
    setDraft('');
  };

  const onKeyDown = (e) => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (e.key === 'Enter' && !e.shiftKey && !touch) {
      e.preventDefault();
      submit();
    }
  };

  const onChange = (e) => {
    setDraft(e.target.value);
    const now = Date.now();
    if (now - lastTyping.current > 2000) {
      lastTyping.current = now;
      chat.sendTyping(true);
    }
    clearTimeout(stopTyping.current);
    stopTyping.current = setTimeout(() => chat.sendTyping(false), 2500);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label={`Live chat with ${brand.name}`}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'fixed z-[75] flex flex-col overflow-hidden bg-charcoal shadow-2xl',
              'inset-0 h-dvh',
              'sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[620px] sm:max-h-[calc(100dvh-8rem)] sm:w-[390px] sm:rounded-2xl sm:border sm:border-smoke',
            )}
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-smoke bg-ink/70 px-4 py-3.5 pt-[max(0.875rem,env(safe-area-inset-top))] backdrop-blur">
              <div className="relative">
                <div className="flex size-11 items-center justify-center rounded-full bg-crimson text-white">
                  <PenTool className="size-5" />
                </div>
                <span
                  className={cn('absolute bottom-0 right-0 size-3 rounded-full border-2 border-charcoal', chat.agentOnline ? 'bg-emerald-400' : 'bg-ash')}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xl leading-tight">{brand.name} Support</p>
                <p className="text-xs text-ash">{chat.agentOnline ? "We're online. Ask us anything" : 'Away. We reply as soon as we can'}</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-ash hover:bg-smoke hover:text-bone">
                <ChevronDown className="size-5 sm:hidden" />
                <X className="hidden size-5 sm:block" />
              </button>
            </header>

            {!chat.connected && chat.loaded && (
              <div className="flex items-center justify-center gap-2 bg-gold/10 py-1.5 text-xs text-gold">
                <WifiOff className="size-3.5" /> Reconnecting...
              </div>
            )}

            {/* Messages */}
            <div ref={scroller} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
              <div className="mb-3 flex">
                <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-smoke px-3.5 py-2.5 text-[15px] leading-snug">
                  Hi, welcome to {brand.name}. Ask us anything about designs, pricing, booking or your deposit.
                </div>
              </div>

              {needsProfile ? (
                <PreChatForm onSubmit={chat.saveProfile} />
              ) : (
                <>
                  <MessageList messages={chat.messages} own="visitor" typing={chat.agentTyping} onRetry={chat.retry} onPaid={(p) => chat.send(`I've just paid ${money(p.amount, p.currency)}${p.reference ? ` for booking ${p.reference}` : ''}. I can send my receipt here if needed.`)} />
                  {chat.messages.length === 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {QUICK_REPLIES.map((q) => (
                        <button
                          key={q}
                          onClick={() => submit(q)}
                          className="rounded-full border border-smoke px-3.5 py-1.5 text-sm text-bone/90 transition-colors hover:border-gold hover:text-gold"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Composer */}
            {!needsProfile && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submit();
                }}
                className="flex items-end gap-2 border-t border-smoke bg-ink/70 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
              >
                <textarea
                  ref={inputRef}
                  value={draft}
                  onChange={onChange}
                  onKeyDown={onKeyDown}
                  rows={1}
                  maxLength={2000}
                  placeholder="Type your message..."
                  aria-label="Message"
                  className="max-h-[120px] min-h-11 flex-1 resize-none rounded-2xl border border-smoke bg-charcoal px-4 py-[11px] text-[15px] leading-snug text-bone placeholder:text-ash/60 focus:border-gold focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-crimson text-white transition-all hover:bg-crimson-dark disabled:bg-smoke disabled:text-ash"
                >
                  <Send className="size-[18px]" />
                </button>
              </form>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close live chat' : 'Open live chat'}
        className={cn(
          'fixed right-4 z-[60] flex size-[52px] items-center justify-center rounded-full bg-crimson text-white shadow-[0_10px_30px_-6px_rgb(193_39_45/0.7)] transition-transform hover:scale-105 active:scale-95',
          'bottom-[max(0.9rem,env(safe-area-inset-bottom))] md:bottom-6 md:right-6 md:size-14',
          !open && chat.unread > 0 && 'animate-pulse-ring',
          open && 'max-sm:hidden',
        )}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {!open && chat.unread > 0 && (
          <span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-semibold text-ink">
            {chat.unread > 9 ? '9+' : chat.unread}
          </span>
        )}
      </button>
    </>
  );
}
