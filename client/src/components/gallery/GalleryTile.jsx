import { assetUrl } from '../../lib/api.js';
import { STYLE_LABELS } from '../../lib/utils.js';

/** One picture in the masonry. The aspect ratio is reserved up front so nothing jumps while images load. */
export default function GalleryTile({ item, onClick, eager = false }) {
  return (
    <button
      onClick={onClick}
      className="group relative mb-4 block w-full overflow-hidden rounded-xl border border-smoke/70 bg-charcoal text-left break-inside-avoid"
      style={{ aspectRatio: item.aspect || 0.8 }}
      aria-label={`View ${item.title}`}
    >
      <img
        src={assetUrl(item.imageUrl)}
        alt={item.title}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/90 via-ink/10 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100 max-md:from-ink/70 max-md:via-transparent">
        <p className="font-display text-xl leading-tight text-bone">{item.title}</p>
        <p className="mt-0.5 text-xs uppercase tracking-widest text-gold">{STYLE_LABELS[item.style] || item.style}</p>
      </div>
    </button>
  );
}
