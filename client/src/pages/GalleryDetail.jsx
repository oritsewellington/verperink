import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, MapPin, Tag } from 'lucide-react';
import { api, assetUrl } from '../lib/api.js';
import { fmtDate } from '../lib/dates.js';
import { STYLE_LABELS } from '../lib/utils.js';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { Badge, EmptyState, Skeleton } from '../components/ui/Bits.jsx';
import { openChat } from '../lib/chatBus.js';

export default function GalleryDetail() {
  const { id } = useParams();
  const { data, isLoading, isError } = useQuery({
    queryKey: ['gallery', 'item', id],
    queryFn: async () => (await api.get(`/gallery/${id}`)).data,
  });

  if (isLoading) {
    return (
      <div className="container-x grid gap-10 pb-24 pt-32 lg:grid-cols-2">
        <Skeleton className="aspect-[4/5] w-full" />
        <div className="space-y-4">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-5/6" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="container-x pb-24 pt-36">
        <EmptyState title="Piece not found" text="It may have been removed.">
          <Button to="/gallery">Back to the gallery</Button>
        </EmptyState>
      </div>
    );
  }

  const { item, related } = data;
  const bookHref = `/book?from=${encodeURIComponent(item.title)}&style=${item.style}`;

  return (
    <>
      <Seo title={item.title} path={`/gallery/${item._id}`} description={item.description || `${item.title}, a ${STYLE_LABELS[item.style] || ''} tattoo.`} image={assetUrl(item.imageUrl)} />
      <article className="container-x pb-20 pt-28 sm:pt-36">
        <Link to="/gallery" className="mb-8 inline-flex items-center gap-2 text-sm text-ash hover:text-gold">
          <ArrowLeft className="size-4" /> Back to gallery
        </Link>

        <div className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <img src={assetUrl(item.imageUrl)} alt={item.title} className="w-full rounded-2xl border border-smoke object-cover" style={{ aspectRatio: item.aspect || 0.8 }} />
          </Reveal>

          <Reveal delay={0.1} className="lg:sticky lg:top-28">
            <p className="eyebrow mb-4">{STYLE_LABELS[item.style] || item.style}</p>
            <h1 className="text-5xl leading-[1.02] sm:text-6xl">{item.title}</h1>
            {item.description && <p className="mt-6 leading-relaxed text-ash">{item.description}</p>}

            <dl className="mt-8 space-y-4 border-y border-smoke py-6 text-sm">
              {item.placement && (
                <div className="flex items-center gap-3">
                  <MapPin className="size-4 text-gold" />
                  <dt className="w-24 text-ash">Placement</dt>
                  <dd>{item.placement}</dd>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Tag className="size-4 text-gold" />
                <dt className="w-24 text-ash">Added</dt>
                <dd>{fmtDate(item.createdAt)}</dd>
              </div>
            </dl>
            {item.tags?.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {item.tags.map((t) => (
                  <Badge key={t}>#{t}</Badge>
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button to={bookHref} size="lg">
                Book something like this
              </Button>
              <Button variant="outline" size="lg" onClick={() => openChat(`Hi, I love "${item.title}". Can you do something similar for me?`)}>
                Ask about this piece
              </Button>
            </div>
            <p className="mt-4 text-xs text-ash">Every tattoo is redrawn from scratch for you. This design will not be copied exactly.</p>
          </Reveal>
        </div>

        {related.length > 0 && (
          <section className="mt-24">
            <h2 className="mb-8 text-4xl">More {STYLE_LABELS[item.style]?.toLowerCase()} work</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {related.map((r) => (
                <Link key={r._id} to={`/gallery/${r._id}`} className="group overflow-hidden rounded-xl border border-smoke">
                  <img src={assetUrl(r.imageUrl)} alt={r.title} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
