import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Images, Loader2 } from 'lucide-react';
import { api } from '../lib/api.js';
import { cn, STYLE_LABELS } from '../lib/utils.js';
import GalleryTile from '../components/gallery/GalleryTile.jsx';
import GalleryLightbox from '../components/gallery/GalleryLightbox.jsx';
import Button from '../components/ui/Button.jsx';
import Seo from '../components/ui/Seo.jsx';
import { PageHero, Section } from '../components/ui/Section.jsx';
import { EmptyState, Skeleton } from '../components/ui/Bits.jsx';

export default function Gallery() {
  const [params, setParams] = useSearchParams();
  const style = params.get('style') || '';
  const [index, setIndex] = useState(-1);

  const { data: styles = [] } = useQuery({
    queryKey: ['gallery', 'styles'],
    queryFn: async () => (await api.get('/gallery/styles')).data.styles,
    staleTime: 5 * 60 * 1000,
  });

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } = useInfiniteQuery({
    queryKey: ['gallery', 'list', style],
    queryFn: async ({ pageParam }) => (await api.get('/gallery', { params: { style: style || undefined, page: pageParam, limit: 18 } })).data,
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });

  const items = useMemo(() => data?.pages.flatMap((p) => p.items) ?? [], [data]);
  const total = styles.reduce((n, s) => n + s.count, 0);

  const setStyle = (s) => setParams(s ? { style: s } : {}, { replace: true });

  return (
    <>
      <Seo title="Gallery" path="/gallery" description="Browse tattoo designs by style: realism, blackwork, fine line, traditional and more." />
      <PageHero eyebrow="Portfolio" title="The work" subtitle="Every piece here was drawn by hand for one person. Find a style you love, then book something of your own." />

      <Section className="!pt-10 sm:!pt-14">
        {/* Filter chips */}
        <div className="-mx-5 mb-10 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0">
          <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            <Chip active={!style} onClick={() => setStyle('')}>
              All <span className="ml-1.5 text-xs opacity-60">{total}</span>
            </Chip>
            {styles
              .slice()
              .sort((a, b) => b.count - a.count)
              .map((s) => (
                <Chip key={s.style} active={style === s.style} onClick={() => setStyle(s.style)}>
                  {STYLE_LABELS[s.style] || s.style} <span className="ml-1.5 text-xs opacity-60">{s.count}</span>
                </Chip>
              ))}
          </div>
        </div>

        {isLoading ? (
          <div className="columns-2 gap-4 md:columns-3 xl:columns-4">
            {[0.8, 1, 0.7, 0.9, 0.75, 1.1, 0.85, 0.7].map((a, i) => (
              <Skeleton key={i} className="mb-4 w-full break-inside-avoid" style={{ aspectRatio: a }} />
            ))}
          </div>
        ) : isError ? (
          <EmptyState icon={Images} title="Could not load the gallery" text="Please check your connection and try again.">
            <Button onClick={() => refetch()}>Try again</Button>
          </EmptyState>
        ) : items.length === 0 ? (
          <EmptyState icon={Images} title="Nothing here yet" text={style ? 'No pieces in this style yet.' : 'New work is being added. Check back soon.'}>
            {style && <Button variant="outline" onClick={() => setStyle('')}>Show all styles</Button>}
          </EmptyState>
        ) : (
          <>
            <div className="columns-2 gap-4 md:columns-3 xl:columns-4">
              {items.map((item, i) => (
                <GalleryTile key={item._id} item={item} eager={i < 4} onClick={() => setIndex(i)} />
              ))}
            </div>
            {hasNextPage && (
              <div className="mt-10 text-center">
                <Button variant="outline" onClick={() => fetchNextPage()} loading={isFetchingNextPage}>
                  {isFetchingNextPage ? <Loader2 className="size-4 animate-spin" /> : null} Load more
                </Button>
              </div>
            )}
          </>
        )}
        <GalleryLightbox items={items} index={index} onClose={() => setIndex(-1)} />
      </Section>
    </>
  );
}

function Chip({ active, children, ...props }) {
  return (
    <button
      className={cn(
        'whitespace-nowrap rounded-full border px-4 py-2 text-sm transition-colors',
        active ? 'border-crimson bg-crimson text-white' : 'border-smoke text-bone/80 hover:border-gold hover:text-gold',
      )}
      aria-pressed={active}
      {...props}
    >
      {children}
    </button>
  );
}
