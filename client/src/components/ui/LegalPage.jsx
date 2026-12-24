import { Link } from "react-router-dom";
import { LEGAL_UPDATED } from "../../legal.js";
import { brand } from "../../lib/brand.js";
import { useSettings } from "../../hooks/useData.js";
import Reveal from "./Reveal.jsx";
import Seo from "./Seo.jsx";
import { PageHero, Section } from "./Section.jsx";

/** Shared layout for Terms and Privacy. */
export default function LegalPage({
  title,
  path,
  description,
  sections,
  other,
}) {
  const { data: settings } = useSettings();
  const contact = settings?.contact || {};
  const artist = contact.artistName || "Ink & Oath";
  const fill = (t) =>
    t.replaceAll("{brand}", brand.name).replaceAll("{artist}", artist);

  return (
    <>
      <Seo title={title} path={path} description={description} />
      <PageHero
        eyebrow="Legal"
        title={title}
        subtitle={`Last updated ${LEGAL_UPDATED}`}
      />
      <Section>
        <div className="mx-auto max-w-3xl space-y-10">
          {sections.map((s) => (
            <Reveal key={s.title}>
              <section>
                <h2 className="mb-3 text-2xl sm:text-3xl">{s.title}</h2>
                <div className="prose-ink text-[15px] sm:text-base">
                  {s.body?.map((p) => (
                    <p key={p}>{fill(p)}</p>
                  ))}
                  {s.list && (
                    <ul className="list-disc space-y-2 pl-5">
                      {s.list.map((li) => (
                        <li key={li}>{fill(li)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </Reveal>
          ))}

          <Reveal>
            <div className="card p-6 text-sm leading-relaxed text-ash">
              <p className="mb-2 font-medium text-bone">Contact</p>
              <p>
                {brand.name} · {artist}
                {contact.city ? ` · ${contact.city}` : ""}
              </p>
              {contact.email && (
                <p>
                  Email:{" "}
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-gold underline underline-offset-2"
                  >
                    {contact.email}
                  </a>
                </p>
              )}
              <p className="mt-3">
                Also read our{" "}
                <Link
                  to={other.to}
                  className="text-gold underline underline-offset-2"
                >
                  {other.label}
                </Link>{" "}
                and our{" "}
                <Link
                  to="/policy"
                  className="text-gold underline underline-offset-2"
                >
                  Deposit and cancellation policy
                </Link>
                .
              </p>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
