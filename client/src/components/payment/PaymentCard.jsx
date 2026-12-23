import { useState } from 'react';
import { ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import { cn, money } from '../../lib/utils.js';

/**
 * The payment request the artist sends inside the private chat.
 * It shows the amount, how to pay, and a clear safety reminder, so the client never has to guess.
 */
export default function PaymentCard({ payment, onPaid, interactive = true }) {
  const [marked, setMarked] = useState(false);
  const { amount, currency, reference, label, method, instructions, url } = payment;

  return (
    <div className="w-full max-w-[19rem] overflow-hidden rounded-2xl border border-gold/40 bg-charcoal text-bone shadow-lg sm:max-w-sm">
      <div className="flex items-center gap-2 border-b border-smoke bg-gold/10 px-4 py-2.5 text-xs font-medium uppercase tracking-widest text-gold">
        <Lock className="size-3.5" /> Payment request
      </div>
      <div className="space-y-3 px-4 py-4">
        <div>
          <p className="font-display text-4xl leading-none text-gold tabular-nums">{money(amount, currency)}</p>
          <p className="mt-1.5 text-sm text-ash">
            {label || 'Deposit'}
            {reference ? ` · Booking ${reference}` : ''}
          </p>
        </div>

        {method && (
          <p className="text-sm">
            <span className="text-ash">Pay with: </span>
            <strong className="font-medium">{method}</strong>
          </p>
        )}
        {instructions && (
          <p className="whitespace-pre-wrap break-words rounded-xl bg-ink/60 px-3 py-2.5 text-sm leading-snug">{instructions}</p>
        )}

        {url && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-crimson-dark"
          >
            Pay securely <ExternalLink className="size-3.5" />
          </a>
        )}

        {interactive && onPaid && (
          <button
            disabled={marked}
            onClick={() => {
              setMarked(true);
              onPaid(payment);
            }}
            className={cn(
              'w-full rounded-full border px-4 py-2 text-sm transition-colors',
              marked ? 'border-emerald-500/40 text-emerald-400' : 'border-smoke text-bone hover:border-gold hover:text-gold',
            )}
          >
            {marked ? 'Sent. We will confirm shortly' : "I've paid, notify the artist"}
          </button>
        )}

        <p className="flex gap-2 text-[11px] leading-snug text-ash">
          <ShieldCheck className="mt-px size-3.5 shrink-0 text-emerald-400" />
          Only pay from this chat. We never ask for gift cards or cryptocurrency. After paying, keep your receipt or screenshot.
        </p>
      </div>
    </div>
  );
}
