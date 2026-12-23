import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarClock, Images, Inbox, MessageSquare, Star } from 'lucide-react';
import { fmtShort } from '../lib/dates.js';
import { Badge, STATUS_TONE } from '../components/ui/Bits.jsx';
import { useAdminStats } from './AdminLayout.jsx';
import { useSettings } from '../hooks/useData.js';
import { PageTitle } from './ui.jsx';

function Stat({ icon: Icon, label, value, to, tone }) {
  return (
    <Link to={to} className="card group p-5 transition-colors hover:border-gold/50">
      <Icon className={`mb-4 size-6 ${tone || 'text-gold'}`} strokeWidth={1.5} />
      <p className="font-display text-5xl tabular-nums">{value ?? '-'}</p>
      <p className="mt-1 text-sm text-ash">{label}</p>
    </Link>
  );
}

export default function Dashboard() {
  const { data: s } = useAdminStats();
  const { data: settings } = useSettings();
  const tz = settings?.timezone;

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="Overview" subtitle="What needs your attention today." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <Stat icon={CalendarClock} label="Awaiting approval" value={s?.pending} to="/admin/bookings" tone="text-crimson" />
        <Stat icon={CalendarCheck} label="Upcoming (30 days)" value={s?.upcoming} to="/admin/bookings" />
        <Stat icon={MessageSquare} label="Unread chats" value={s?.unreadChats} to="/admin/chats" tone="text-crimson" />
        <Stat icon={Inbox} label="Unread messages" value={s?.unreadContact} to="/admin" />
        <Stat icon={Star} label="Reviews to approve" value={s?.pendingReviews} to="/admin/reviews" />
        <Stat icon={Images} label="Gallery pieces" value={s?.gallery} to="/admin/gallery" />
      </div>

      <section className="mt-10">
        <h2 className="mb-4 text-3xl">Next sessions</h2>
        {s?.next?.length ? (
          <div className="card divide-y divide-smoke/70">
            {s.next.map((b) => (
              <Link key={b._id} to="/admin/bookings" className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-smoke/30">
                <div>
                  <p className="font-medium">{b.client.name}</p>
                  <p className="text-sm text-ash">
                    {b.serviceTitle} · {b.client.city}, {b.client.country}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm tabular-nums">{fmtShort(b.startAt, tz)}</p>
                  <Badge tone={STATUS_TONE[b.status]}>{b.status}</Badge>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="card p-6 text-sm text-ash">No upcoming sessions yet. Times are shown in studio time.</p>
        )}
      </section>
    </div>
  );
}
