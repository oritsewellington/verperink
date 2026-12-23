import { Check, ClipboardCheck, CreditCard, MessageCircle, Sparkles } from 'lucide-react';
import { openChat } from '../../lib/chatBus.js';
import { cn } from '../../lib/utils.js';
import Button from '../ui/Button.jsx';
import PaymentCard from './PaymentCard.jsx';

const STEPS = [
  { icon: ClipboardCheck, title: 'Booking received', text: 'Your request and reference number are saved.' },
  { icon: Sparkles, title: 'Quote confirmed', text: 'The artist emails your design, placement, size, date, total price and deposit. Nothing to pay yet.' },
  { icon: CreditCard, title: 'Pay your deposit', text: 'The artist sends a payment request in the live chat with the amount and how to pay. You will see it as a card like the example below.' },
  { icon: Check, title: 'Date confirmed', text: 'Once your deposit arrives, your date is locked in and you get a final confirmation email.' },
];

/** "current" is the 0-based step the client is on. */
export default function PaymentSteps({ current = 0, reference, quoteSent = false, className }) {
  return (
    <div className={cn('rounded-2xl border border-gold/30 bg-gold/[0.04] p-6 sm:p-8', className)}>
      <p className="eyebrow mb-3">How payment works</p>
      <h2 className="text-3xl leading-tight sm:text-4xl">Four simple steps, all in writing</h2>

      <ol className="mt-7 space-y-0">
        {STEPS.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const Icon = s.icon;
          return (
            <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
              {i < STEPS.length - 1 && <span className={cn('absolute left-[17px] top-9 h-[calc(100%-2rem)] w-px', done ? 'bg-emerald-500/50' : 'bg-smoke')} aria-hidden />}
              <span
                className={cn(
                  'z-10 flex size-9 shrink-0 items-center justify-center rounded-full border',
                  done && 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400',
                  active && 'border-crimson bg-crimson text-white',
                  !done && !active && 'border-smoke bg-charcoal text-ash',
                )}
              >
                {done ? <Check className="size-4" /> : <Icon className="size-4" strokeWidth={1.6} />}
              </span>
              <div className="min-w-0 pt-1">
                <p className={cn('text-[15px] font-medium', !done && !active && 'text-bone/70')}>
                  {i + 1}. {s.title}
                  {active && <span className="ml-2 rounded-full bg-crimson/20 px-2 py-0.5 text-[11px] font-normal text-crimson">You are here</span>}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-ash">{s.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="mt-6">
        <p className="mb-2 text-xs uppercase tracking-widest text-ash">Example of what you will see in the chat</p>
        <PaymentCard
          interactive={false}
          payment={{ amount: 150, currency: 'USD', reference, label: 'Deposit', method: 'Secure payment link', instructions: '', url: '' }}
        />
      </div>

      <div className="mt-6 rounded-xl border border-smoke bg-ink/50 p-4 text-sm leading-relaxed text-bone/85">
        <p className="font-medium text-gold">Staying safe</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5">
          <li>Only pay after you have received your written quote.</li>
          <li>Only pay through the request you see in this website&apos;s live chat, or a link in an email from the studio.</li>
          <li>We never ask for gift cards, cryptocurrency or payment through social media messages.</li>
        </ul>
      </div>

      <Button
        className="mt-5 w-full sm:w-auto"
        variant={quoteSent ? 'primary' : 'outline'}
        onClick={() => openChat(`Hi, my booking reference is ${reference}. ${quoteSent ? "I'm ready to pay my deposit." : 'I have a question.'}`)}
      >
        <MessageCircle className="size-4" /> {quoteSent ? 'Open chat to pay deposit' : 'Questions? Ask in the live chat'}
      </Button>
    </div>
  );
}
