import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { fromZonedTime } from 'date-fns-tz';
import { api, assetUrl, errorMessage } from '../lib/api.js';
import { cityOfTimezone, fmtDateTime, fmtShort } from '../lib/dates.js';
import { cn, SIZE_OPTIONS, STYLE_LABELS } from '../lib/utils.js';
import { useSettings } from '../hooks/useData.js';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Field.jsx';
import Modal from '../components/ui/Modal.jsx';
import { Badge, EmptyState, STATUS_TONE } from '../components/ui/Bits.jsx';
import { PageTitle } from './ui.jsx';

const FILTERS = ['all', 'pending', 'confirmed', 'completed', 'declined', 'cancelled'];

const toLocalInput = (iso, tz) => {
  // "2027-01-06T10:00" in the studio timezone, for <input type="datetime-local">
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(iso));
  const get = (t) => parts.find((p) => p.type === t).value;
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
};

export default function Bookings() {
  const queryClient = useQueryClient();
  const { data: settings } = useSettings();
  const tz = settings?.timezone || 'UTC';
  const [status, setStatus] = useState('pending');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'bookings', status, q, page],
    queryFn: async () => (await api.get('/bookings', { params: { status: status === 'all' ? undefined : status, q: q || undefined, page, limit: 15 } })).data,
    placeholderData: keepPreviousData,
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'bookings'] });
    queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
  };

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="Bookings" subtitle={`Times are shown in studio time (${cityOfTimezone(tz)}).`} />

      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 scrollbar-none lg:mx-0 lg:px-0">
          <div className="flex w-max gap-2">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => { setStatus(f); setPage(1); }}
                className={cn('rounded-full border px-4 py-1.5 text-sm capitalize transition-colors', status === f ? 'border-crimson bg-crimson text-white' : 'border-smoke text-bone/80 hover:border-gold')}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ash" />
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Search name, email, reference"
            className="h-11 w-full rounded-xl border border-smoke bg-ink/60 pl-10 pr-3 text-sm placeholder:text-ash/60 focus:border-gold focus:outline-none"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="card h-64 animate-pulse" />
      ) : !data?.items.length ? (
        <EmptyState title="No bookings here" text="They will appear as soon as clients book." />
      ) : (
        <div className="card divide-y divide-smoke/70 overflow-hidden">
          {data.items.map((b) => (
            <button key={b._id} onClick={() => setSelected(b)} className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-smoke/30">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-medium">
                  {b.client.name}
                  <span className="font-mono text-xs text-ash">{b.reference}</span>
                </p>
                <p className="truncate text-sm text-ash">
                  {b.serviceTitle} · {b.client.city}, {b.client.country}
                </p>
              </div>
              <div className="flex items-center gap-3 text-right">
                <div>
                  <p className="text-sm tabular-nums">{fmtShort(b.startAt, tz)}</p>
                  <p className="text-xs text-ash">{b.depositStatus === 'received' ? 'Deposit received' : 'Deposit awaited'}</p>
                </div>
                <Badge tone={STATUS_TONE[b.status]}>{b.status}</Badge>
              </div>
            </button>
          ))}
        </div>
      )}

      {data && data.pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4 text-sm text-ash">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-full p-2 hover:bg-smoke disabled:opacity-30" aria-label="Previous page">
            <ChevronLeft className="size-5" />
          </button>
          Page {data.page} of {data.pages}
          <button disabled={page >= data.pages} onClick={() => setPage(page + 1)} className="rounded-full p-2 hover:bg-smoke disabled:opacity-30" aria-label="Next page">
            <ChevronRight className="size-5" />
          </button>
        </div>
      )}

      {selected && <BookingModal booking={selected} tz={tz} onClose={() => setSelected(null)} onChanged={(b) => { setSelected(b); refresh(); }} />}
    </div>
  );
}

function BookingModal({ booking: b, tz, onClose, onChanged }) {
  const [notes, setNotes] = useState(b.adminNotes || '');
  const [when, setWhen] = useState(toLocalInput(b.startAt, tz));
  const [notify, setNotify] = useState(true);

  const patch = useMutation({
    mutationFn: async (body) => (await api.patch(`/bookings/${b._id}`, { notify, ...body })).data.booking,
    onSuccess: (updated) => {
      toast.success('Saved');
      onChanged(updated);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const reschedule = () => {
    // The input is studio-local; convert it to a real instant.
    if (!when) return toast.error('Pick a new date and time.');
    patch.mutate({ startAt: fromZonedTime(when, tz).toISOString() });
  };

  const size = SIZE_OPTIONS.find((o) => o.value === b.size)?.label || b.size;

  return (
    <Modal open onClose={onClose} title={b.client.name} maxWidth="max-w-2xl">
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Badge tone={STATUS_TONE[b.status]}>{b.status}</Badge>
        <span className="font-mono text-sm text-gold">{b.reference}</span>
      </div>

      <dl className="space-y-3 text-sm">
        <Line label="Service">{b.serviceTitle}</Line>
        <Line label="Studio time">{fmtDateTime(b.startAt, tz)}</Line>
        <Line label="Client time">
          {fmtDateTime(b.startAt, b.clientTimezone)} ({cityOfTimezone(b.clientTimezone)})
        </Line>
        <Line label="Email"><a className="text-gold hover:underline" href={`mailto:${b.client.email}`}>{b.client.email}</a></Line>
        <Line label="Phone"><a className="text-gold hover:underline" href={`tel:${b.client.phone}`}>{b.client.phone}</a></Line>
        <Line label="From">{b.client.city}, {b.client.country}</Line>
        <Line label="Tattoo">{b.placement} · {size}{b.style ? ` · ${STYLE_LABELS[b.style] || b.style}` : ''}</Line>
        <Line label="Idea"><span className="whitespace-pre-wrap">{b.description}</span></Line>
        {b.referenceImages?.length > 0 && (
          <Line label="References">
            <div className="flex flex-wrap gap-2">
              {b.referenceImages.map((u) => (
                <a key={u} href={assetUrl(u)} target="_blank" rel="noopener noreferrer">
                  <img src={assetUrl(u)} alt="Reference" className="size-20 rounded-lg border border-smoke object-cover" />
                </a>
              ))}
            </div>
          </Line>
        )}
      </dl>

      <div className="my-6 hairline" />

      {(b.status === 'pending' || b.status === 'confirmed') && <QuotePanel booking={b} onChanged={onChanged} />}

      <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm text-ash">
        <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="size-4 accent-[#c1272d]" />
        Email the client about changes
      </label>

      <div className="flex flex-wrap gap-2">
        {b.status === 'pending' && (
          <>
            <Button size="sm" loading={patch.isPending} onClick={() => patch.mutate({ status: 'confirmed' })}>
              <Check className="size-4" /> Confirm
            </Button>
            <Button size="sm" variant="danger" loading={patch.isPending} onClick={() => patch.mutate({ status: 'declined' })}>
              <X className="size-4" /> Decline
            </Button>
          </>
        )}
        {b.status === 'confirmed' && (
          <>
            <Button size="sm" variant="gold" loading={patch.isPending} onClick={() => patch.mutate({ status: 'completed' })}>
              Mark completed
            </Button>
            <Button size="sm" variant="danger" loading={patch.isPending} onClick={() => patch.mutate({ status: 'cancelled' })}>
              Cancel booking
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="outline"
          loading={patch.isPending}
          onClick={() => patch.mutate({ depositStatus: b.depositStatus === 'received' ? 'awaiting' : 'received', notify: false })}
        >
          {b.depositStatus === 'received' ? 'Deposit received (undo)' : 'Mark deposit received'}
        </Button>
      </div>

      {(b.status === 'pending' || b.status === 'confirmed') && (
        <div className="mt-6 flex flex-wrap items-end gap-3">
          <div className="flex-1">
            <Input label={`Reschedule (studio time, ${cityOfTimezone(tz)})`} type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </div>
          <Button variant="outline" loading={patch.isPending} onClick={reschedule}>
            Move
          </Button>
        </div>
      )}

      <div className="mt-6">
        <Textarea label="Private notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
        <Button size="sm" variant="ghost" className="mt-2" onClick={() => patch.mutate({ adminNotes: notes, notify: false })}>
          Save notes
        </Button>
      </div>
    </Modal>
  );
}

/** The quote confirmation: agreed price and deposit, emailed to the client BEFORE they pay. */
function QuotePanel({ booking: b, onChanged }) {
  const [price, setPrice] = useState(b.quotedPrice ?? '');
  const [deposit, setDeposit] = useState(b.depositAmount ?? 0);
  const [note, setNote] = useState(b.quoteNote || '');
  const [link, setLink] = useState(b.paymentLink || '');

  const save = useMutation({
    mutationFn: async (send) =>
      (await api.post(`/bookings/${b._id}/quote`, { quotedPrice: Number(price), depositAmount: Number(deposit), quoteNote: note, paymentLink: link, send })).data.booking,
    onSuccess: (updated, send) => {
      toast.success(send ? 'Quote confirmation emailed to the client' : 'Quote saved');
      onChanged(updated);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const ready = Number(price) > 0 && Number(deposit) >= 0;

  return (
    <div className="mb-6 rounded-2xl border border-gold/30 bg-gold/[0.04] p-5">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-2xl">Quote confirmation</h3>
        {b.quoteSentAt ? <Badge tone="green">Sent {fmtShort(b.quoteSentAt)}</Badge> : <Badge tone="gold">Not sent yet</Badge>}
      </div>
      <p className="mb-4 text-sm text-ash">
        Send this before sharing any payment details. The email lists the design, placement, size, artist, date, total price and deposit.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={`Total price (${b.currency})`} type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Input label={`Deposit (${b.currency})`} type="number" min="0" value={deposit} onChange={(e) => setDeposit(e.target.value)} />
      </div>
      <Textarea
        label="Agreed design (shown in the email)"
        rows={2}
        wrapperClassName="mt-4"
        placeholder="e.g. Black and grey realistic wolf, left forearm, about 12 cm"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Input
        label="Secure payment link (optional)"
        wrapperClassName="mt-4"
        placeholder="https://buy.stripe.com/... or a Square / PayPal link for this deposit"
        hint="Create it in your payment dashboard for the exact deposit. Your bank details stay private."
        value={link}
        onChange={(e) => setLink(e.target.value)}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="sm" disabled={!ready} loading={save.isPending} onClick={() => save.mutate(true)}>
          {b.quoteSentAt ? 'Update and resend quote' : 'Save and email quote'}
        </Button>
        <Button size="sm" variant="ghost" disabled={!ready} loading={save.isPending} onClick={() => save.mutate(false)}>
          Save only
        </Button>
      </div>
    </div>
  );
}

const Line = ({ label, children }) => (
  <div className="grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-4">
    <dt className="text-ash">{label}</dt>
    <dd>{children}</dd>
  </div>
);
