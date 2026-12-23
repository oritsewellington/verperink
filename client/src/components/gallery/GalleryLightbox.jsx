import Lightbox from 'yet-another-react-lightbox';
import Zoom from 'yet-another-react-lightbox/plugins/zoom';
import 'yet-another-react-lightbox/styles.css';
import { Link } from 'react-router-dom';
import { assetUrl } from '../../lib/api.js';
import { STYLE_LABELS } from '../../lib/utils.js';

/** Full-screen viewer with swipe, keyboard and pinch-zoom, plus "Book something like this". */
export default function GalleryLightbox({ items, index, onClose }) {
  const slides = items.map((i) => ({ src: assetUrl(i.imageUrl), alt: i.title, item: i }));

  return (
    <Lightbox
      open={index >= 0}
      index={Math.max(index, 0)}
      close={onClose}
      slides={slides}
      plugins={[Zoom]}
      carousel={{ finite: false, padding: 0, spacing: '8%' }}
      controller={{ closeOnBackdropClick: true }}
      styles={{ container: { backgroundColor: 'rgba(11,11,12,0.96)' } }}
      render={{
        slideFooter: ({ slide }) => {
          const it = slide.item;
          if (!it) return null;
          return (
            <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-gradient-to-t from-ink via-ink/80 to-transparent px-5 pb-6 pt-16 text-center sm:flex-row sm:justify-between sm:text-left">
              <div>
                <p className="font-display text-2xl text-bone">{it.title}</p>
                <p className="text-xs uppercase tracking-widest text-gold">
                  {STYLE_LABELS[it.style] || it.style}
                  {it.placement ? ` · ${it.placement}` : ''}
                </p>
              </div>
              <div className="flex gap-2">
                <Link to={`/gallery/${it._id}`} onClick={onClose} className="rounded-full border border-smoke px-4 py-2 text-sm text-bone hover:border-gold hover:text-gold">
                  Details
                </Link>
                <Link
                  to={`/book?from=${encodeURIComponent(it.title)}&style=${it.style}`}
                  onClick={onClose}
                  className="rounded-full bg-crimson px-4 py-2 text-sm font-medium text-white hover:bg-crimson-dark"
                >
                  Book something like this
                </Link>
              </div>
            </div>
          );
        },
      }}
    />
  );
}
