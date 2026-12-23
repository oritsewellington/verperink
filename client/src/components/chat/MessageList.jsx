import { Fragment } from 'react';
import { AlertCircle, Check, Clock } from 'lucide-react';
import { chatDayLabel, chatTime, sameDay } from '../../lib/dates.js';
import { cn } from '../../lib/utils.js';
import PaymentCard from '../payment/PaymentCard.jsx';

const URL_SPLIT = /(https?:\/\/[^\s<]+[^\s<.,;:!?)"'])/g;
const IS_URL = /^https?:\/\//;

/** Makes links clickable. React escapes everything else, so this is safe. */
function linkify(text, own) {
  return text.split(URL_SPLIT).map((part, i) =>
    IS_URL.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className={cn('underline underline-offset-2', own ? 'text-white' : 'text-gold')}>
        {part}
      </a>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

export function TypingBubble() {
  return (
    <div className="flex">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-smoke px-4 py-3" aria-label="Typing">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-1.5 animate-dot rounded-full bg-ash" style={{ animationDelay: `${i * 0.18}s` }} />
        ))}
      </div>
    </div>
  );
}

/**
 * Chat transcript shared by the visitor widget and the admin inbox.
 * `own` is who "you" are: 'visitor' on the website, 'agent' in the dashboard.
 */
export default function MessageList({ messages, own, typing, onRetry, onPaid }) {
  return (
    <div className="space-y-1" role="log" aria-live="polite">
      {messages.map((m, i) => {
        const prev = messages[i - 1];
        const next = messages[i + 1];
        const mine = m.sender === own;
        const newDay = !prev || !sameDay(prev.createdAt, m.createdAt);
        const endOfGroup =
          !next || next.sender !== m.sender || !sameDay(next.createdAt, m.createdAt) || new Date(next.createdAt) - new Date(m.createdAt) > 5 * 60 * 1000;
        const startOfGroup = newDay || !prev || prev.sender !== m.sender;

        return (
          <Fragment key={m.id}>
            {newDay && (
              <div className="flex justify-center py-3">
                <span className="rounded-full bg-smoke/70 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-ash">
                  {chatDayLabel(m.createdAt)}
                </span>
              </div>
            )}
            <div className={cn('flex flex-col', mine ? 'items-end' : 'items-start', startOfGroup && !newDay && 'pt-2')}>
              {m.isAuto && startOfGroup && <span className="mb-1 ml-1 text-[11px] text-ash">Automatic reply</span>}
              {m.payment ? (
                <PaymentCard payment={m.payment} interactive={own === 'visitor'} onPaid={onPaid} />
              ) : (
              <div
                className={cn(
                  'max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-[15px] leading-snug',
                  mine ? 'bg-crimson text-white' : 'bg-smoke text-bone',
                  mine ? (endOfGroup ? 'rounded-br-md' : '') : endOfGroup ? 'rounded-bl-md' : '',
                  m.status === 'sending' && 'opacity-70',
                )}
              >
                {linkify(m.text, mine)}
              </div>
              )}
              {m.status === 'failed' ? (
                <button onClick={() => onRetry?.(m)} className="mt-1 flex items-center gap-1 text-[11px] text-crimson hover:underline">
                  <AlertCircle className="size-3" /> Not sent. Tap to retry
                </button>
              ) : (
                endOfGroup && (
                  <span className="mt-1 flex items-center gap-1 px-1 text-[11px] text-ash">
                    {chatTime(m.createdAt)}
                    {mine && (m.status === 'sending' ? <Clock className="size-3" /> : <Check className="size-3" />)}
                  </span>
                )
              )}
            </div>
          </Fragment>
        );
      })}
      {typing && (
        <div className="pt-2">
          <TypingBubble />
        </div>
      )}
    </div>
  );
}
