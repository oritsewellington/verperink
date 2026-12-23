import { useEffect, useState } from 'react';
import { Clock, Globe2 } from 'lucide-react';
import { browserTimezone, cityOfTimezone, fmtDate, fmtTime, fmtTzName } from '../../lib/dates.js';
import { useSettings } from '../../hooks/useData.js';

/** Shows the studio clock next to the visitor's own clock, so timezone differences are obvious. */
export default function TimezoneCard() {
  const { data: settings } = useSettings();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const studioTz = settings?.timezone || 'America/New_York';
  const mine = browserTimezone();
  const rows = [
    { label: 'Studio', tz: studioTz },
    { label: 'You', tz: mine },
  ];

  return (
    <div className="card relative overflow-hidden p-6 sm:p-8">
      <Globe2 className="absolute -right-8 -top-8 size-44 text-smoke/40" strokeWidth={0.75} aria-hidden />
      <p className="eyebrow mb-6 flex items-center gap-2">
        <Clock className="size-4" /> Right now
      </p>
      <div className="relative space-y-6">
        {rows.map((r) => (
          <div key={r.label} className="flex items-end justify-between gap-4 border-b border-smoke/70 pb-5 last:border-0 last:pb-0">
            <div>
              <p className="text-sm text-ash">{r.label}</p>
              <p className="font-display text-2xl">{cityOfTimezone(r.tz)}</p>
              <p className="text-xs text-ash">
                {fmtDate(now, r.tz)} · {fmtTzName(now, r.tz)}
              </p>
            </div>
            <p className="font-display text-5xl tabular-nums text-gold">{fmtTime(now, r.tz)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
