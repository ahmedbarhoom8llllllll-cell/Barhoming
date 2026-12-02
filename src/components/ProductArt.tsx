import type { ArtKind } from '../lib/types';

/** Authored SVG still lifes — temporary imagery until admins upload R2 photos. */
export function ProductArt({ kind, label }: { kind: ArtKind; label: string }) {
  const common = {
    stroke: 'var(--ink-800)',
    strokeWidth: 2.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg className="product-art" viewBox="0 0 240 200" role="img" aria-label={label}>
      <defs>
        <linearGradient id="glaze" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--cobalt-500)" />
          <stop offset="100%" stopColor="var(--cobalt-700)" />
        </linearGradient>
        <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--paper-50)" />
          <stop offset="100%" stopColor="var(--paper-300)" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="178" rx="78" ry="9" fill="var(--ink-800)" opacity="0.08" />

      {kind === 'cup' && (
        <g {...common}>
          <path d="M74 78h84l-8 72a18 18 0 0 1-18 16h-32a18 18 0 0 1-18-16L74 78Z" fill="url(#glaze)" />
          <path d="M158 92h10a20 20 0 0 1 0 40h-13" fill="none" />
          <ellipse cx="116" cy="78" rx="42" ry="10" fill="var(--paper-50)" />
          <path d="M96 48c6-7 6-12 0-18M120 46c6-7 6-12 0-18M144 48c6-7 6-12 0-18" fill="none" opacity="0.45" />
        </g>
      )}

      {kind === 'mug' && (
        <g {...common}>
          <path d="M84 58h68l-7 94a17 17 0 0 1-17 15h-20a17 17 0 0 1-17-15L84 58Z" fill="url(#glaze)" />
          <path d="M152 74h12a22 22 0 0 1 0 44h-14" fill="none" />
          <ellipse cx="118" cy="58" rx="34" ry="9" fill="var(--paper-50)" />
          <path d="M104 32c6-7 6-12 0-18M130 30c6-7 6-12 0-18" fill="none" opacity="0.45" />
        </g>
      )}

      {kind === 'kettle' && (
        <g {...common}>
          <path d="M82 78c4-16 18-26 38-26s34 10 38 26l8 66a18 18 0 0 1-18 20H92a18 18 0 0 1-18-20l8-66Z" fill="url(#steel)" />
          <path d="M156 88l26-18 6 8-24 30" fill="url(#steel)" />
          <path d="M88 70c0-26 14-42 32-42s32 16 32 42" fill="none" />
          <rect x="108" y="18" width="24" height="10" rx="5" fill="var(--cobalt-600)" />
          <path d="M112 34c6-6 6-10 0-14M128 34c6-6 6-10 0-14" fill="none" opacity="0.4" />
        </g>
      )}

      {kind === 'teapot' && (
        <g {...common}>
          <path d="M76 88c0-20 18-34 44-34s44 14 44 34l-6 48a22 22 0 0 1-22 20h-32a22 22 0 0 1-22-20l-6-48Z" fill="url(#glaze)" />
          <path d="M164 94l24-16 5 8-22 26" fill="url(#glaze)" />
          <path d="M76 96c-18-4-30 4-30 18s14 22 28 16" fill="none" />
          <path d="M96 56h48" />
          <circle cx="120" cy="48" r="7" fill="var(--paper-50)" />
          <path d="M104 30c6-7 6-12 0-18M132 30c6-7 6-12 0-18" fill="none" opacity="0.45" />
        </g>
      )}

      {kind === 'set' && (
        <g {...common}>
          <rect x="46" y="140" width="148" height="20" rx="10" fill="var(--ochre-500)" opacity="0.85" />
          <path d="M64 80h44l-4 48a10 10 0 0 1-10 9H78a10 10 0 0 1-10-9L64 80Z" fill="url(#glaze)" />
          <path d="M98 66h44l-4 62a10 10 0 0 1-10 9h-20a10 10 0 0 1-10-9L98 66Z" fill="url(#steel)" />
          <path d="M132 80h44l-4 48a10 10 0 0 1-10 9h-20a10 10 0 0 1-10-9L132 80Z" fill="url(#glaze)" />
          <path d="M86 58c5-6 5-10 0-14M120 44c5-6 5-10 0-14M154 58c5-6 5-10 0-14" fill="none" opacity="0.45" />
        </g>
      )}
    </svg>
  );
}
