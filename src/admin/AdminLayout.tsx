import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Boxes,
  ClipboardList,
  FileText,
  Globe2,
  LayoutDashboard,
  Menu,
  Package,
  RotateCcw,
  Settings,
  ShoppingBag,
  Tags,
  Truck,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import type { TranslationKey } from '../i18n/translations';
import { useApp } from '../state/AppContext';

const links: { to: string; label: TranslationKey; icon: typeof LayoutDashboard }[] = [
  { to: '/admin', label: 'nav.dashboard', icon: LayoutDashboard },
  { to: '/admin/products', label: 'nav.products', icon: Package },
  { to: '/admin/categories', label: 'nav.categories', icon: Tags },
  { to: '/admin/stock', label: 'nav.stock', icon: Boxes },
  { to: '/admin/sales', label: 'nav.sales', icon: ShoppingBag },
  { to: '/admin/returns', label: 'nav.returns', icon: RotateCcw },
  { to: '/admin/suppliers', label: 'nav.suppliers', icon: Truck },
  { to: '/admin/reports', label: 'nav.reports', icon: BarChart3 },
  { to: '/admin/audit', label: 'nav.audit', icon: FileText },
  { to: '/admin/settings', label: 'nav.settings', icon: Settings },
];

export function AdminLayout() {
  const { t, locale, setLocale, session, settings, signOut } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      {open && <button className="sidebar-scrim" aria-label={t('common.close')} onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'sidebar--open' : ''}`}>
        <div className="sidebar-head">
          <BrandMark compact to="/admin" />
          <button className="sidebar-close" onClick={() => setOpen(false)} aria-label={t('common.close')}>
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label={t('nav.dashboard')}>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{t(label)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-foot">
          <Link className="sidebar-link" to="/" onClick={() => setOpen(false)}>
            <ClipboardList size={18} aria-hidden="true" />
            <span>{t('nav.backToSite')}</span>
          </Link>
          <button className="sidebar-link" onClick={handleSignOut}>
            <Globe2 size={18} aria-hidden="true" />
            <span>{t('nav.signOut')}</span>
          </button>
          <div className="sidebar-user">
            <span className="user-avatar" aria-hidden="true">O</span>
            <span>
              <strong>{session ?? settings.username ?? ''}</strong>
              <small>{t('nav.dashboard')}</small>
            </span>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="topbar-menu" onClick={() => setOpen(true)} aria-label={t('nav.menu')}>
            <Menu size={20} aria-hidden="true" />
          </button>
          <div className="topbar-spacer" />
          <span className="live-pill">
            <span className="live-dot" aria-hidden="true" />
            {t('dashboard.live')}
          </span>
          <button
            className="locale-toggle"
            onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
            aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
          >
            <Globe2 size={16} aria-hidden="true" />
            <span>{locale === 'ar' ? 'EN' : 'عربي'}</span>
          </button>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
