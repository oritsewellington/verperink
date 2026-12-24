import { useState } from "react";
import { PenTool } from "lucide-react";
import { about } from "../content.js";
import { brand } from "../lib/brand.js";
import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import Seo from "../components/ui/Seo.jsx";
import { PageHero, Section } from "../components/ui/Section.jsx";

/** Drop a portrait at client/public/artist.jpg and it shows up here. Until then, an ornamental panel. */
function ArtistPhoto() {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-smoke bg-charcoal">
      {!failed && (
        <img
          src="/artist.jpg"
          alt={`Jason Snowman, tattoo artist at ${brand.name}`}
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
      {failed && (
        <div className="flex size-full flex-col items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgb(193_39_45/0.25),transparent_55%)]">
          <PenTool className="size-14 text-gold" strokeWidth={1} />
          <p className="mt-4 font-script text-4xl text-bone">{brand.name}</p>
        </div>
      )}
      <div className="pointer-events-none absolute inset-3 rounded-xl border border-gold/25" />
    </div>
  );
}

export default function About() {
  return (
    <>
      <Seo
        title="About"
        path="/about"
        description={`Meet Jason Snowman, the artist behind ${brand.name}: a custom tattoo studio built on hand-drawn design and a calm, clean space.`}
      />
      <PageHero eyebrow="About Jason Snowman" title={about.headline} />

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
          <Reveal>
            <ArtistPhoto />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="prose-ink text-base sm:text-lg">
              {about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to="/book">Book a consultation</Button>
              <Button to="/gallery" variant="outline">
                See the work
              </Button>
            </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="raised">
        <div className="grid gap-5 md:grid-cols-3">
          {about.values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className="card h-full p-8">
                <span className="font-display text-5xl text-crimson">
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-3xl">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-ash">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
