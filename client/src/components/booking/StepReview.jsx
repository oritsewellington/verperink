import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { cityOfTimezone, fmtLongDate, fmtTime, fmtTzName } from '../../lib/dates.js';
import { assetUrl } from '../../lib/api.js';
import { durationLabel, money, SIZE_OPTIONS, STYLE_LABELS } from '../../lib/utils.js';
import { useSettings } from '../../hooks/useData.js';
import Button from '../ui/Button.jsx';

function Row({ label, children }) {
  return (
    <div className="grid gap-1 border-b border-smoke/70 py-4 last:border-0 sm:grid-cols-[10rem_1fr] sm:gap-6">
      <dt className="text-sm text-ash">{label}</dt>
      <dd className="text-[15px] text-bone">{children}</dd>
    </div>
  );
}

export default function StepReview({ service, slot, timezone, details, images, submitting, onBack, onConfirm }) {
  const { data: settings } = useSettings();
  const size = SIZE_OPTIONS.find((o) => o.value === details.size)?.label || details.size;

  return (
    <div className="space-y-6">
      <dl className="card px-5 sm:px-8">
        <Row label="Service">
          {service.title}
          <span className="block text-sm text-ash">
            {durationLabel(service.durationMinutes)}
            {service.startingPrice > 0 ? ` · from ${money(service.startingPrice, service.currency)}` : ''}
          </span>
        </Row>
        <Row label="Estimate">
          {service.startingPrice > 0 ? `From ${money(service.startingPrice, service.currency)}` : 'Free'}
          <span className="block text-sm text-ash">
            {service.deposit > 0
              ? `Deposit ${money(service.deposit, service.currency)}, deducted from your final price. Final quote after the artist reviews your idea.`
              : 'No deposit needed.'}
          </span>
        </Row>
        <Row label="When">
          {fmtLongDate(slot.startAt, timezone)}
          <span className="block text-sm text-ash">
            {fmtTime(slot.startAt, timezone)} to {fmtTime(slot.endAt, timezone)} ({fmtTzName(slot.startAt, timezone)}, {cityOfTimezone(timezone)})
          </span>
          {settings?.timezone && settings.timezone !== timezone && (
            <span className="block text-xs text-ash">
              Studio time: {fmtTime(slot.startAt, settings.timezone)} ({cityOfTimezone(settings.timezone)})
            </span>
          )}
        </Row>
        <Row label="Name">{details.name}</Row>
        <Row label="Contact">
          {details.email}
          <span className="block text-sm text-ash">{details.phone}</span>
        </Row>
        <Row label="From">
          {details.city}, {details.country}
        </Row>
        <Row label="Tattoo">
          {details.placement} · {size}
          {details.style && <span className="block text-sm text-ash">{STYLE_LABELS[details.style] || details.style}</span>}
        </Row>
        <Row label="Your idea">
          <span className="whitespace-pre-wrap">{details.description}</span>
        </Row>
        {images.length > 0 && (
          <Row label="References">
            <div className="flex flex-wrap gap-2">
              {images.map((u) => (
                <img key={u} src={assetUrl(u)} alt="Reference" className="size-16 rounded-lg border border-smoke object-cover" />
              ))}
            </div>
          </Row>
        )}
      </dl>

      <div className="flex gap-3 rounded-2xl border border-gold/30 bg-gold/5 p-5 text-sm leading-relaxed text-bone/85">
        <Info className="mt-0.5 size-5 shrink-0 text-gold" />
        <div>
          <p className="mb-1 font-medium text-gold">Please do not pay yet</p>
          <p className="mb-2">
            You will first receive a quote confirmation by email: design, placement, size, artist, date, total price and deposit.
          </p>
          {settings?.paymentInstructions || 'After that, the artist will send you a payment request in the live chat with the amount and how to pay.'}{' '}
          <Link to="/policy" target="_blank" className="text-gold underline underline-offset-2">
            Deposit policy
          </Link>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={onBack} disabled={submitting}>
          Back
        </Button>
        <Button size="lg" loading={submitting} onClick={onConfirm}>
          Send booking request
        </Button>
      </div>
    </div>
  );
}
