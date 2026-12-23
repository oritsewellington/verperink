import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { brand } from '../../lib/brand.js';
import { openChat } from '../../lib/chatBus.js';
import { cityOfTimezone } from '../../lib/dates.js';
import { useSettings } from '../../hooks/useData.js';
import { Logo, NAV_LINKS } from './Navbar.jsx';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const to12h = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${suffix}`;
};

/** Turns the weekly schedule into short lines such as "Tue to Fri: 10 AM to 6 PM". */
export function hoursSummary(weekly = []) {
  const open = weekly.filter((d) => d.enabled);
  if (!open.length) return [];
  const lines = [];
  let i = 0;
  const ordered = [1, 2, 3, 4, 5, 6, 0].map((n) => weekly.find((d) => d.day === n)).filter(Boolean);
  while (i < ordered.length) {
    const d = ordered[i];
    if (!d.enabled) {
      i += 1;
      continue;
    }
    let j = i;
    while (j + 1 < ordered.length && ordered[j + 1].enabled && ordered[j + 1].start === d.start && ordered[j + 1].end === d.end) j += 1;
    const label = i === j ? DAY_NAMES[d.day] : `${DAY_NAMES[d.day]} to ${DAY_NAMES[ordered[j].day]}`;
    lines.push({ label, hours: `${to12h(d.start)} to ${to12h(d.end)}` });
    i = j + 1;
  }
  return lines;
}

export default function Footer() {
  const { data: settings } = useSettings();
  const contact = settings?.contact || {};
  const hours = hoursSummary(settings?.weekly);

  return (
    <footer className="border-t border-smoke/70 bg-charcoal/40 pb-28 pt-16 md:pb-10">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo className="text-3xl" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ash">{brand.tagline} Clients welcome from across the United States.</p>
            <button
              onClick={() => openChat()}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-smoke px-5 py-2.5 text-sm text-bone transition-colors hover:border-gold hover:text-gold"
            >
              <MessageCircle className="size-4" /> Start a live chat
            </button>
          </div>

          <div className="md:col-span-3">
            <h3 className="eyebrow mb-5 font-sans">Explore</h3>
            <ul className="space-y-3 text-sm">
              {[{ to: '/book', label: 'Book a session' }, ...NAV_LINKS, { to: '/policy', label: 'Deposit policy' }, { to: '/terms', label: 'Terms of Service' }, { to: '/privacy', label: 'Privacy Policy' }].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-ash transition-colors hover:text-bone">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="eyebrow mb-5 font-sans">Studio</h3>
            <ul className="space-y-3 text-sm text-ash">
              {contact.city && (
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                  <span>
                    {contact.address ? `${contact.address}, ` : ''}
                    {contact.city}
                  </span>
                </li>
              )}
              {contact.email && (
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
                  <a href={`mailto:${contact.email}`} className="hover:text-bone">
                    {contact.email}
                  </a>
                </li>
              )}
              {contact.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                  <a href={`tel:${contact.phone}`} className="hover:text-bone">
                    {contact.phone}
                  </a>
                </li>
              )}
              {hours.length > 0 && (
                <li className="flex gap-3">
                  <Clock className="mt-0.5 size-4 shrink-0 text-gold" />
                  <div>
                    {hours.map((h) => (
                      <div key={h.label}>
                        <span className="text-bone/80">{h.label}:</span> {h.hours}
                      </div>
                    ))}
                    <div className="mt-1 text-xs text-ash/70">Studio time ({cityOfTimezone(settings.timezone)})</div>
                  </div>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="hairline mt-14" />
        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-xs text-ash/80 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {brand.name}. All rights reserved. Clients must be 18 or older.
          </p>
          <Link to="/admin" className="hover:text-bone">
            Artist login
          </Link>
        </div>
      </div>
    </footer>
  );
}
