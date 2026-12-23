import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { api, errorMessage } from '../lib/api.js';
import { openChat } from '../lib/chatBus.js';
import { cityOfTimezone } from '../lib/dates.js';
import { useSettings } from '../hooks/useData.js';
import Button from '../components/ui/Button.jsx';
import { Input, Textarea } from '../components/ui/Field.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { PageHero, Section } from '../components/ui/Section.jsx';
import { hoursSummary } from '../components/layout/Footer.jsx';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name'),
  email: z.string().trim().email('Enter a valid email'),
  subject: z.string().trim().optional(),
  message: z.string().trim().min(10, 'Tell us a little more (10+ characters)'),
  website: z.string().optional(), // honeypot: hidden from people, bots fill it
});

export default function Contact() {
  const { data: settings } = useSettings();
  const contact = settings?.contact || {};
  const hours = hoursSummary(settings?.weekly);
  const mapQuery = [contact.address, contact.city].filter(Boolean).join(', ');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    try {
      await api.post('/contact', values);
      toast.success('Message sent. We will reply by email soon.');
      reset();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const whatsappDigits = (contact.whatsapp || '').replace(/\D/g, '');

  return (
    <>
      <Seo title="Contact" path="/contact" description="Get in touch: send a message, start a live chat, or find the studio." />
      <PageHero eyebrow="Contact" title="Let's talk about your idea" subtitle="Send a message, or start a live chat for a faster answer." />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <Reveal>
            <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6 sm:p-9" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Name" required autoComplete="name" error={errors.name} {...register('name')} />
                <Input label="Email" type="email" required autoComplete="email" error={errors.email} {...register('email')} />
              </div>
              <Input label="Subject" error={errors.subject} {...register('subject')} />
              <Textarea label="Message" required rows={6} error={errors.message} {...register('message')} />
              <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" {...register('website')} />
              <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                Send message
              </Button>
            </form>
          </Reveal>

          <Reveal delay={0.1} className="space-y-5">
            <div className="card p-6 sm:p-8">
              <h2 className="text-3xl">Prefer a quick answer?</h2>
              <p className="mt-2 text-sm text-ash">Our live chat is the fastest way to ask about designs, pricing and deposits.</p>
              <Button className="mt-5 w-full" onClick={() => openChat()}>
                <MessageCircle className="size-4" /> Start live chat
              </Button>
            </div>

            <div className="card space-y-4 p-6 text-sm sm:p-8">
              {contact.email && (
                <Row icon={Mail}>
                  <a href={`mailto:${contact.email}`} className="hover:text-gold">{contact.email}</a>
                </Row>
              )}
              {contact.phone && (
                <Row icon={Phone}>
                  <a href={`tel:${contact.phone}`} className="hover:text-gold">{contact.phone}</a>
                </Row>
              )}
              {whatsappDigits && (
                <Row icon={MessageCircle}>
                  <a href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
                    WhatsApp: {contact.whatsapp}
                  </a>
                </Row>
              )}
              {mapQuery && <Row icon={MapPin}>{mapQuery}</Row>}
              {hours.length > 0 && (
                <Row icon={Clock}>
                  <div>
                    {hours.map((h) => (
                      <div key={h.label}>
                        <span className="text-ash">{h.label}:</span> {h.hours}
                      </div>
                    ))}
                    <p className="mt-1 text-xs text-ash">Studio time ({cityOfTimezone(settings.timezone)})</p>
                  </div>
                </Row>
              )}
              {!contact.email && !contact.phone && !mapQuery && <p className="text-ash">Studio details will appear here once they are added in the admin dashboard.</p>}
            </div>

            {mapQuery && (
              <div className="overflow-hidden rounded-2xl border border-smoke">
                <iframe
                  title="Studio location"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full"
                  style={{ filter: 'grayscale(1) invert(0.9) contrast(0.9)' }}
                  src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`}
                />
              </div>
            )}
          </Reveal>
        </div>
      </Section>
    </>
  );
}

function Row({ icon: Icon, children }) {
  return (
    <div className="flex gap-3.5 text-bone/90">
      <Icon className="mt-0.5 size-4 shrink-0 text-gold" />
      <div>{children}</div>
    </div>
  );
}
