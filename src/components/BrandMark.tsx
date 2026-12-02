import { Link } from 'react-router-dom';
import { useApp } from '../state/AppContext';
import { localized } from '../lib/format';

export function BrandMark({ compact = false, to = '/' }: { compact?: boolean; to?: string }) {
  const { settings, locale } = useApp();
  const name = localized(settings.storeName, locale);

  return (
    <Link className={`brand ${compact ? 'brand--compact' : ''}`} to={to} aria-label={name}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <path d="M8 17h19v10a7 7 0 0 1-7 7h-5a7 7 0 0 1-7-7V17Z" fill="currentColor" opacity="0.95" />
          <path d="M27 19h3a4 4 0 0 1 0 8h-3" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          <path d="M14 11c1.8-2.2 1.8-3.8 0-6M21 11c1.8-2.2 1.8-3.8 0-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </svg>
      </span>
      <span className="brand-word">{settings.logoText || name}</span>
    </Link>
  );
}
