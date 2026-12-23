import { useMemo, useState } from 'react';
import { DayPicker } from 'react-day-picker';
import { useQuery } from '@tanstack/react-query';
import { addDays, format, startOfMonth } from 'date-fns';
import { Globe2, Loader2 } from 'lucide-react';
import { api, errorMessage } from '../../lib/api.js';
import { cityOfTimezone, fmtDate, fmtTime, fmtTzName, timezoneList } from '../../lib/dates.js';
import { cn } from '../../lib/utils.js';
import { useSettings } from '../../hooks/useData.js';
import { Select } from '../ui/Field.jsx';

const toKey = (d) => format(d, 'yyyy-MM-dd');
const fromKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/**
 * The calendar days are STUDIO dates (the artist's working days). The times underneath are real moments,
 * shown in the CLIENT's chosen timezone, so someone in London sees their own clock.
 */
export default function StepDateTime({ service, dateKey, onDate, slot, onSlot, timezone, onTimezone }) {
  const { data: settings } = useSettings();
  const [month, setMonth] = useState(() => (dateKey ? startOfMonth(fromKey(dateKey)) : startOfMonth(new Date())));
  const monthKey = format(month, 'yyyy-MM');

  const datesQuery = useQuery({
    queryKey: ['avail', 'dates', monthKey, service._id],
    queryFn: async () => (await api.get('/availability/dates', { params: { month: monthKey, serviceId: service._id } })).data,
  });
  const available = useMemo(() => new Set(datesQuery.data?.dates || []), [datesQuery.data]);

  const slotsQuery = useQuery({
    queryKey: ['avail', 'slots', dateKey, service._id],
    enabled: Boolean(dateKey),
    queryFn: async () => (await api.get('/availability/slots', { params: { date: dateKey, serviceId: service._id } })).data,
  });

  const studioTz = settings?.timezone || datesQuery.data?.timezone;
  const zones = useMemo(() => {
    const list = timezoneList();
    return list.includes(timezone) ? list : [timezone, ...list];
  }, [timezone]);

  const today = new Date();
  const lastMonth = settings ? addDays(today, settings.maxAdvanceDays) : addDays(today, 120);
  const slots = slotsQuery.data?.slots || [];

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-smoke bg-charcoal p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Globe2 className="mt-1 size-5 shrink-0 text-gold" />
          <div className="min-w-0 flex-1">
            <Select label="Your timezone" value={timezone} onChange={(e) => onTimezone(e.target.value)} wrapperClassName="max-w-md">
              {zones.map((z) => (
                <option key={z} value={z}>
                  {z.replace(/_/g, ' ')}
                </option>
              ))}
            </Select>
            {studioTz && (
              <p className="mt-2 text-xs text-ash">
                The studio is in {cityOfTimezone(studioTz)} ({studioTz}). All times below are shown in <strong className="text-bone">your</strong> timezone.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
        <div className="relative mx-auto w-fit rounded-2xl border border-smoke bg-charcoal p-3 sm:p-5">
          {datesQuery.isFetching && <Loader2 className="absolute right-4 top-4 size-4 animate-spin text-ash" />}
          <DayPicker
            mode="single"
            weekStartsOn={1}
            month={month}
            onMonthChange={setMonth}
            startMonth={startOfMonth(today)}
            endMonth={lastMonth}
            selected={dateKey ? fromKey(dateKey) : undefined}
            onSelect={(d) => d && onDate(toKey(d))}
            disabled={(d) => !available.has(toKey(d))}
            modifiers={{ available: (d) => available.has(toKey(d)) }}
            modifiersClassNames={{ available: 'rdp-available' }}
          />
          <p className="mt-2 px-2 text-center text-xs text-ash">Highlighted days have open times.</p>
        </div>

        <div>
          <h3 className="mb-4 text-2xl sm:text-3xl">{dateKey ? 'Pick a time' : 'Choose a day first'}</h3>

          {!dateKey && <p className="text-sm text-ash">Select a highlighted day on the calendar to see available times.</p>}

          {dateKey && slotsQuery.isLoading && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-smoke/60" />
              ))}
            </div>
          )}

          {slotsQuery.isError && <p className="text-sm text-crimson">{errorMessage(slotsQuery.error)}</p>}

          {dateKey && slotsQuery.isSuccess && slots.length === 0 && (
            <p className="rounded-xl border border-smoke bg-charcoal p-4 text-sm text-ash">That day just filled up. Please choose another day.</p>
          )}

          {slots.length > 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {slots.map((s) => {
                const active = slot?.startAt === s.startAt;
                return (
                  <button
                    key={s.startAt}
                    type="button"
                    onClick={() => onSlot(s)}
                    aria-pressed={active}
                    className={cn(
                      'rounded-xl border px-3 py-3 text-center transition-all',
                      active ? 'border-crimson bg-crimson text-white' : 'border-smoke bg-charcoal hover:border-gold',
                    )}
                  >
                    <span className="block text-base font-medium tabular-nums">{fmtTime(s.startAt, timezone)}</span>
                    <span className={cn('block text-[11px]', active ? 'text-white/80' : 'text-ash')}>
                      {fmtDate(s.startAt, timezone)} · {fmtTzName(s.startAt, timezone)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
