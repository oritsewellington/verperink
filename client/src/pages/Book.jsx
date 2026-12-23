import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorMessage } from '../lib/api.js';
import { browserTimezone } from '../lib/dates.js';
import { cn } from '../lib/utils.js';
import { useServices } from '../hooks/useData.js';
import StepDateTime from '../components/booking/StepDateTime.jsx';
import StepDetails from '../components/booking/StepDetails.jsx';
import StepReview from '../components/booking/StepReview.jsx';
import StepService from '../components/booking/StepService.jsx';
import Button from '../components/ui/Button.jsx';
import Seo from '../components/ui/Seo.jsx';

const STEPS = ['Service', 'Date and time', 'Details', 'Review'];

function Stepper({ step }) {
  return (
    <ol className="mb-10 flex items-center" aria-label="Progress">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={label} className={cn('flex items-center', i < STEPS.length - 1 && 'flex-1')} aria-current={current ? 'step' : undefined}>
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium transition-colors',
                  done && 'border-crimson bg-crimson text-white',
                  current && 'border-gold text-gold',
                  !done && !current && 'border-smoke text-ash',
                )}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={cn('hidden text-sm sm:block', current ? 'text-bone' : 'text-ash')}>{label}</span>
            </div>
            {i < STEPS.length - 1 && <span className={cn('mx-3 h-px flex-1 transition-colors', done ? 'bg-crimson' : 'bg-smoke')} />}
          </li>
        );
      })}
    </ol>
  );
}

export default function Book() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const { data: services = [] } = useServices();

  const [step, setStep] = useState(0);
  const [service, setService] = useState(null);
  const [dateKey, setDateKey] = useState('');
  const [slot, setSlot] = useState(null);
  const [timezone, setTimezone] = useState(browserTimezone);
  const [details, setDetails] = useState(null);
  const [images, setImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Deep links: /book?service=ID  and  /book?from=Piece&style=realism (from the gallery)
  const prefill = useMemo(() => {
    const from = params.get('from');
    return {
      style: params.get('style') || '',
      description: from ? `I'd like something inspired by "${from}". ` : '',
    };
  }, [params]);

  useEffect(() => {
    const id = params.get('service');
    if (id && services.length && !service) {
      const found = services.find((s) => s._id === id);
      if (found) {
        setService(found);
        setStep(1);
      }
    }
  }, [params, services, service]);

  useEffect(() => window.scrollTo({ top: 0, behavior: 'smooth' }), [step]);

  const chooseService = (s) => {
    if (service?._id !== s._id) {
      setDateKey('');
      setSlot(null);
    }
    setService(s);
  };

  const confirm = async () => {
    setSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        serviceId: service._id,
        startAt: slot.startAt,
        clientTimezone: timezone,
        ...details,
        style: details.style || '',
        referenceImages: images,
        agree: true,
      });
      queryClient.invalidateQueries({ queryKey: ['avail'] });
      navigate(`/book/confirmation/${data.booking.reference}`, { replace: true, state: { booking: data.booking } });
    } catch (err) {
      const status = err.response?.status;
      toast.error(errorMessage(err));
      if (status === 409) {
        // Someone else took the slot a moment ago: refresh and send them back to pick another.
        queryClient.invalidateQueries({ queryKey: ['avail'] });
        setSlot(null);
        setStep(1);
      }
      setSubmitting(false);
    }
  };

  const canContinue = (step === 0 && service) || (step === 1 && slot);

  return (
    <>
      <Seo title="Book a session" path="/book" description="Book your tattoo consultation or session online. Times are shown in your timezone." />
      <div className="container-x pb-28 pt-28 sm:pt-36">
        <div className="mx-auto max-w-4xl">
          <p className="eyebrow mb-3">Book online</p>
          <h1 className="mb-3 text-5xl sm:text-6xl">{['Choose your session', 'Pick a date and time', 'Tell us about your tattoo', 'Review and send'][step]}</h1>
          <p className="mb-10 max-w-xl text-ash">
            {step === 0 && 'Not sure? Start with a free consultation. We will plan the rest together.'}
            {step === 1 && 'Times are shown in your own timezone, so there is no maths to do.'}
            {step === 2 && 'The more you share, the better the design. You can send references too.'}
            {step === 3 && 'Check everything below. The artist reviews every request and confirms by email.'}
          </p>

          <Stepper step={step} />

          {step === 0 && <StepService value={service} onSelect={chooseService} />}
          {step === 1 && service && (
            <StepDateTime
              service={service}
              dateKey={dateKey}
              onDate={(d) => {
                setDateKey(d);
                setSlot(null);
              }}
              slot={slot}
              onSlot={setSlot}
              timezone={timezone}
              onTimezone={setTimezone}
            />
          )}
          {step === 2 && (
            <StepDetails
              defaults={details || prefill}
              images={images}
              onImages={setImages}
              onBack={() => setStep(1)}
              onSubmit={(values) => {
                setDetails(values);
                setStep(3);
              }}
            />
          )}
          {step === 3 && details && slot && (
            <StepReview
              service={service}
              slot={slot}
              timezone={timezone}
              details={details}
              images={images}
              submitting={submitting}
              onBack={() => setStep(2)}
              onConfirm={confirm}
            />
          )}

          {step < 2 && (
            <div className="mt-10 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              {step > 0 ? (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              ) : (
                <span />
              )}
              <Button size="lg" disabled={!canContinue} onClick={() => setStep(step + 1)}>
                Continue
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
