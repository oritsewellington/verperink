import { Link, useLocation, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarPlus, CheckCircle2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { api } from '../lib/api.js';
import { cityOfTimezone, fmtLongDate, fmtTime, fmtTzName } from '../lib/dates.js';
import { downloadIcs } from '../lib/ics.js';
import { money } from '../lib/utils.js';
import BeforePay from '../components/pricing/BeforePay.jsx';
import PaymentSteps from '../components/payment/PaymentSteps.jsx';
import Button from '../components/ui/Button.jsx';
import Seo from '../components/ui/Seo.jsx';
import { Badge, EmptyState, Skeleton, STATUS_TONE } from '../components/ui/Bits.jsx';

export default function BookingConfirmation() {
  const { reference } = useParams();
  const { state } = useLocation();

  const { data: booking, isLoading, isError } = useQuery({
    queryKey: ['booking', reference],
    queryFn: async () => (await api.get(`/bookings/lookup/${reference}`)).data.booking,
    initialData: state?.booking,
    staleTime: 30 * 1000,
  });

  if (isLoading) {
    return (
      <div className="container-x max-w-2xl pb-24 pt-36">
        <Skeleton className="h-96" />
      </div>
    );
  }
  if (isError || !booking) {
    return (
      <div className="container-x max-w-2xl pb-24 pt-36">
        <EmptyState title="Booking not found" text="Check the reference in your email and try again.">
          <Button to="/book">Make a new booking</Button>
        </EmptyState>
      </div>
    );
  }

  const tz = booking.clientTimezone;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(booking.reference);
      toast.success('Reference copied');
    } catch {
      toast.error('Could not copy. Please note it down.');
    }
  };

  return (
    <>
      <Seo title="Booking received" noindex />
      <div className="container-x pb-28 pt-28 sm:pt-36">
        <div className="mx-auto max-w-2xl">
          <div className="mb-8 text-center">
            <CheckCircle2 className="mx-auto mb-5 size-14 text-emerald-400" strokeWidth={1.25} />
            <h1 className="text-5xl sm:text-6xl">Request received</h1>
            <p className="mx-auto mt-4 max-w-md text-ash">
              Thank you, {booking.name.split(' ')[0]}. A confirmation email is on its way. The artist will review your request and confirm.
            </p>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-smoke bg-ink/40 px-6 py-5">
              <div>
                <p className="text-xs uppercase tracking-widest text-ash">Reference</p>
                <p className="font-display text-3xl tracking-wider text-gold">{booking.reference}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={STATUS_TONE[booking.status]}>{booking.status}</Badge>
                <button onClick={copy} aria-label="Copy reference" className="rounded-full p-2 text-ash hover:bg-smoke hover:text-bone">
                  <Copy className="size-4" />
                </button>
              </div>
            </div>
            <dl className="divide-y divide-smoke/70 px-6">
              <div className="py-4">
                <dt className="text-sm text-ash">Service</dt>
                <dd className="mt-0.5">{booking.serviceTitle}</dd>
              </div>
              <div className="py-4">
                <dt className="text-sm text-ash">When (your time)</dt>
                <dd className="mt-0.5">{fmtLongDate(booking.startAt, tz)}</dd>
                <dd className="text-sm text-ash">
                  {fmtTime(booking.startAt, tz)} to {fmtTime(booking.endAt, tz)} · {fmtTzName(booking.startAt, tz)} ({cityOfTimezone(tz)})
                </dd>
                {booking.studioTimezone !== tz && (
                  <dd className="text-xs text-ash">
                    Studio time: {fmtTime(booking.startAt, booking.studioTimezone)} ({cityOfTimezone(booking.studioTimezone)})
                  </dd>
                )}
              </div>
              {booking.quoteSentAt ? (
                <div className="py-4">
                  <dt className="text-sm text-ash">Your quote</dt>
                  <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-6 gap-y-1">
                    <span>
                      Total <strong className="font-display text-2xl text-gold">{money(booking.quotedPrice, booking.currency)}</strong>
                    </span>
                    <span>
                      Deposit <strong className="font-display text-2xl text-gold">{money(booking.depositAmount, booking.currency)}</strong>
                    </span>
                  </dd>
                  {booking.quoteNote && <dd className="mt-1 text-sm text-ash">{booking.quoteNote}</dd>}
                </div>
              ) : (
                <div className="py-4">
                  <dt className="text-sm text-ash">Estimated deposit</dt>
                  <dd className="mt-0.5 text-sm leading-relaxed text-bone/85">
                    {booking.depositAmount > 0 ? `${money(booking.depositAmount, booking.currency)}, deducted from your final price. ` : 'No deposit needed. '}
                    Your exact quote is confirmed by email before you pay.
                  </dd>
                </div>
              )}
            </dl>
          </div>

          <PaymentSteps
            className="mt-6"
            current={booking.status === 'confirmed' ? 3 : booking.depositStatus === 'received' ? 3 : booking.quoteSentAt ? 2 : 1}
            reference={booking.reference}
            quoteSent={Boolean(booking.quoteSentAt)}
          />

          {booking.quoteSentAt && booking.paymentLink && (
            <div className="mt-4 rounded-2xl border border-smoke p-5 text-center">
              <p className="mb-3 text-sm text-ash">The artist also sent a secure payment link for your deposit.</p>
              <Button href={booking.paymentLink} target="_blank" rel="noopener noreferrer">
                Pay deposit securely
              </Button>
            </div>
          )}

          <BeforePay compact className="mt-6" />

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              variant="outline"
              onClick={() =>
                downloadIcs({
                  uid: booking.reference,
                  title: `Tattoo: ${booking.serviceTitle}`,
                  description: `Booking reference ${booking.reference}`,
                  startAt: booking.startAt,
                  endAt: booking.endAt,
                })
              }
            >
              <CalendarPlus className="size-4" /> Add to calendar
            </Button>
            <Button to="/aftercare" variant="ghost">
              Read the aftercare guide
            </Button>
            <Link to="/" className="self-center text-sm text-ash hover:text-bone sm:ml-auto">
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
