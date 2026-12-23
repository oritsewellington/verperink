import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorMessage, fieldErrors } from '../lib/api.js';
import { fmtDate, timezoneList } from '../lib/dates.js';
import Button from '../components/ui/Button.jsx';
import { Input, Select, Textarea } from '../components/ui/Field.jsx';
import { PageTitle, Panel, Switch } from './ui.jsx';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function Schedule() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});

  const { data } = useQuery({ queryKey: ['admin', 'settings'], queryFn: async () => (await api.get('/settings')).data.settings });
  useEffect(() => {
    if (data && !form) setForm(JSON.parse(JSON.stringify(data)));
  }, [data, form]);

  const save = useMutation({
    mutationFn: async () => {
      const { timezone, weekly, stepMinutes, bufferMinutes, minNoticeHours, maxAdvanceDays, maxPerDay, paymentInstructions, contact } = form;
      const num = (v) => Number(v);
      return api.put('/settings', {
        timezone,
        weekly: weekly.map(({ day, enabled, start, end }) => ({ day, enabled, start, end })),
        stepMinutes: num(stepMinutes),
        bufferMinutes: num(bufferMinutes),
        minNoticeHours: num(minNoticeHours),
        maxAdvanceDays: num(maxAdvanceDays),
        maxPerDay: num(maxPerDay),
        paymentInstructions,
        contact: { artistName: contact.artistName || '', email: contact.email || '', phone: contact.phone || '', whatsapp: contact.whatsapp || '', address: contact.address || '', city: contact.city || '' },
      });
    },
    onSuccess: () => {
      setErrors({});
      toast.success('Settings saved');
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      queryClient.invalidateQueries({ queryKey: ['avail'] });
    },
    onError: (err) => {
      setErrors(fieldErrors(err));
      toast.error(errorMessage(err));
    },
  });

  if (!form) return <div className="card mx-auto h-64 max-w-4xl animate-pulse" />;

  const setDay = (day, patch) => setForm((f) => ({ ...f, weekly: f.weekly.map((d) => (d.day === day ? { ...d, ...patch } : d)) }));
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const setContact = (patch) => setForm((f) => ({ ...f, contact: { ...f.contact, ...patch } }));
  const zones = timezoneList();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageTitle title="Schedule and settings" subtitle="Working hours, rules for clients booking, and the studio details shown on the website." />

      <Panel>
        <h2 className="mb-1 text-3xl">Working hours</h2>
        <p className="mb-5 text-sm text-ash">Times are in the studio timezone below. Clients in other countries see them converted automatically.</p>
        <Select label="Studio timezone" value={form.timezone} onChange={(e) => set({ timezone: e.target.value })} error={errors.timezone} wrapperClassName="mb-6 max-w-md">
          {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
        </Select>
        <div className="divide-y divide-smoke/70">
          {ORDER.map((n) => {
            const d = form.weekly.find((x) => x.day === n);
            const idx = form.weekly.indexOf(d);
            return (
              <div key={n} className="flex flex-wrap items-center gap-4 py-3.5">
                <Switch checked={d.enabled} onChange={(v) => setDay(n, { enabled: v })} label={`Open on ${DAYS[n]}`} />
                <span className="w-28 text-sm">{DAYS[n]}</span>
                {d.enabled ? (
                  <div className="flex items-center gap-2">
                    <input type="time" value={d.start} onChange={(e) => setDay(n, { start: e.target.value })} className="h-10 rounded-lg border border-smoke bg-ink/60 px-3 text-sm [color-scheme:dark]" aria-label={`${DAYS[n]} opening time`} />
                    <span className="text-ash">to</span>
                    <input type="time" value={d.end} onChange={(e) => setDay(n, { end: e.target.value })} className="h-10 rounded-lg border border-smoke bg-ink/60 px-3 text-sm [color-scheme:dark]" aria-label={`${DAYS[n]} closing time`} />
                    {errors[`weekly.${idx}.end`] && <span className="text-xs text-crimson">{errors[`weekly.${idx}.end`]}</span>}
                  </div>
                ) : (
                  <span className="text-sm text-ash">Closed</span>
                )}
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-5 text-3xl">Booking rules</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Start times every (minutes)" type="number" value={form.stepMinutes} onChange={(e) => set({ stepMinutes: e.target.value })} hint="60 = a new start time each hour" />
          <Input label="Rest time between sessions (minutes)" type="number" value={form.bufferMinutes} onChange={(e) => set({ bufferMinutes: e.target.value })} />
          <Input label="Minimum notice (hours)" type="number" value={form.minNoticeHours} onChange={(e) => set({ minNoticeHours: e.target.value })} hint="How soon before a session clients can still book" />
          <Input label="Book up to (days ahead)" type="number" value={form.maxAdvanceDays} onChange={(e) => set({ maxAdvanceDays: e.target.value })} />
          <Input label="Max bookings per day" type="number" value={form.maxPerDay} onChange={(e) => set({ maxPerDay: e.target.value })} />
        </div>
      </Panel>

      <Panel>
        <h2 className="mb-5 text-3xl">Deposit instructions</h2>
        <Textarea label="Shown to clients after booking and in their email" rows={4} value={form.paymentInstructions} onChange={(e) => set({ paymentInstructions: e.target.value })} />
      </Panel>

      <Panel>
        <h2 className="mb-5 text-3xl">Studio details</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Artist name" hint="Shown in the quote confirmation email as the selected artist" wrapperClassName="sm:col-span-2" value={form.contact.artistName || ''} onChange={(e) => setContact({ artistName: e.target.value })} />
          <Input label="Public email" value={form.contact.email} onChange={(e) => setContact({ email: e.target.value })} />
          <Input label="Phone" value={form.contact.phone} onChange={(e) => setContact({ phone: e.target.value })} />
          <Input label="WhatsApp number" hint="Optional, e.g. +1 555 123 4567" value={form.contact.whatsapp} onChange={(e) => setContact({ whatsapp: e.target.value })} />
          <Input label="City" value={form.contact.city} onChange={(e) => setContact({ city: e.target.value })} />
          <Input label="Street address" wrapperClassName="sm:col-span-2" value={form.contact.address} onChange={(e) => setContact({ address: e.target.value })} />
        </div>
      </Panel>

      <div className="flex justify-end">
        <Button size="lg" loading={save.isPending} onClick={() => save.mutate()}>
          Save settings
        </Button>
      </div>

      <DaysOff />
    </div>
  );
}

function DaysOff() {
  const queryClient = useQueryClient();
  const [range, setRange] = useState({ start: '', end: '', reason: '' });
  const { data: items = [] } = useQuery({ queryKey: ['admin', 'blocked'], queryFn: async () => (await api.get('/settings/blocked')).data.items });

  const add = useMutation({
    mutationFn: () => api.post('/settings/blocked', { start: range.start, end: range.end || range.start, reason: range.reason }),
    onSuccess: () => {
      setRange({ start: '', end: '', reason: '' });
      queryClient.invalidateQueries({ queryKey: ['admin', 'blocked'] });
      queryClient.invalidateQueries({ queryKey: ['avail'] });
      toast.success('Days blocked');
    },
    onError: (err) => toast.error(errorMessage(err)),
  });
  const remove = useMutation({
    mutationFn: (id) => api.delete(`/settings/blocked/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'blocked'] });
      queryClient.invalidateQueries({ queryKey: ['avail'] });
    },
  });

  const label = (b) => (b.start === b.end ? fmtDate(`${b.start}T12:00:00Z`, 'UTC') : `${fmtDate(`${b.start}T12:00:00Z`, 'UTC')} to ${fmtDate(`${b.end}T12:00:00Z`, 'UTC')}`);

  return (
    <Panel>
      <h2 className="mb-1 text-3xl">Days off and holidays</h2>
      <p className="mb-5 text-sm text-ash">Block one day or a whole range (travel, holidays). Clients cannot book these dates.</p>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_1.4fr_auto]">
        <Input label="From" type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} className="[color-scheme:dark]" />
        <Input label="To (optional)" type="date" value={range.end} min={range.start} onChange={(e) => setRange({ ...range, end: e.target.value })} className="[color-scheme:dark]" />
        <Input label="Reason (private)" value={range.reason} onChange={(e) => setRange({ ...range, reason: e.target.value })} />
        <Button disabled={!range.start} loading={add.isPending} onClick={() => add.mutate()}>Block</Button>
      </div>
      {items.length > 0 && (
        <ul className="mt-6 divide-y divide-smoke/70 rounded-xl border border-smoke">
          {items.map((b) => (
            <li key={b._id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <span>{label(b)}{b.reason && <span className="text-ash"> · {b.reason}</span>}</span>
              <button onClick={() => remove.mutate(b._id)} aria-label="Remove" className="rounded-full p-1.5 text-ash hover:bg-smoke hover:text-crimson">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
