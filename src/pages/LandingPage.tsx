import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Coffee,
  Globe2,
  LayoutGrid,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { ProductArt } from '../components/ProductArt';
import { Button, Modal } from '../components/ui';
import { api } from '../lib/api';
import { formatNumber, localized } from '../lib/format';
import type { Category, Product } from '../lib/types';
import { useApp } from '../state/AppContext';

export function LandingPage() {
  const { t, locale, setLocale, settings, money } = useApp();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [active, setActive] = useState<Product | null>(null);
  const [inquiry, setInquiry] = useState('');

  useEffect(() => {
    void api.listFeatured().then(setFeatured);
    void api.listCategories().then(setCategories);
  }, []);

  const phoneDigits = useMemo(() => settings.whatsapp.replace(/[^\d]/g, ''), [settings.whatsapp]);
  const hasContact = Boolean(phoneDigits || settings.phone);
  const whatsappHref = phoneDigits ? `https://wa.me/${phoneDigits}` : undefined;
  const phoneHref = settings.phone ? `tel:${settings.phone.replace(/[^\d+]/g, '')}` : undefined;

  const askAbout = (product: Product) => {
    setInquiry(localized(product.name, locale));
    setActive(null);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="landing">
      <a className="skip-link" href="#main">
        {t('landing.collection')}
      </a>

      <header className="public-header">
        <div className="public-header-inner">
          <BrandMark />
          <nav className="public-nav" aria-label="Primary">
            <a href="#collection">{t('landing.collection')}</a>
            <a href="#about">{t('landing.about')}</a>
            <a href="#contact">{t('landing.contact')}</a>
          </nav>
          <div className="public-header-actions">
            <button
              className="locale-toggle"
              onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}
              aria-label={locale === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}
            >
              <Globe2 size={16} aria-hidden="true" />
              <span>{locale === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <Link className="admin-link" to="/admin">
              {t('nav.dashboard')}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <h1>{localized(settings.heroTitle, locale)}</h1>
              <p className="hero-subtitle">{localized(settings.heroSubtitle, locale)}</p>
              <div className="hero-actions">
                <a className="btn btn--primary btn--md" href="#collection">
                  {t('landing.heroCta')}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
                <a className="btn btn--hero-ghost btn--md" href="#contact">
                  {t('landing.heroSecondary')}
                </a>
              </div>
              <p className="hero-note">{t('landing.heroNote')}</p>
            </div>

            <div className="hero-stage" aria-hidden="true">
              <div className="stage-disc stage-disc--one" />
              <div className="stage-disc stage-disc--two" />
              <div className="stage-object stage-object--back">
                <ProductArt kind="kettle" label="" />
              </div>
              <div className="stage-object stage-object--front">
                <ProductArt kind="cup" label="" />
              </div>
              <div className="stage-object stage-object--small">
                <ProductArt kind="teapot" label="" />
              </div>
            </div>
          </div>
        </section>

        <section className="section section--categories" id="about">
          <div className="section-inner">
            <div className="section-head">
              <h2>{t('landing.categoriesTitle')}</h2>
              <p>{t('landing.categoriesSubtitle')}</p>
            </div>
            <ul className="category-row">
              {categories.map((category, index) => {
                const Icon = index === 1 ? Coffee : index === 3 ? LayoutGrid : Sparkles;
                return (
                  <li key={category.id} className="category-chip">
                    <span className="category-icon">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span>{localized(category.name, locale)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="section section--featured" id="collection">
          <div className="section-inner">
            <div className="section-head section-head--split">
              <div>
                <h2>{t('landing.featuredTitle')}</h2>
                <p>{t('landing.featuredSubtitle')}</p>
              </div>
              <a className="text-link" href="#contact">
                {t('landing.contact')} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>

            {featured.length === 0 ? (
              <p className="featured-empty">{t('landing.noFeatured')}</p>
            ) : (
              <ul className="product-grid">
                {featured.map((product, index) => {
                  const lowestPrice = Math.min(...product.variants.map((variant) => variant.price));
                  return (
                    <li key={product.id} className="product-card">
                      <div className={`product-card-art product-card-art--${index % 3}`}>
                        <ProductArt kind={product.art} label={localized(product.name, locale)} />
                      </div>
                      <div className="product-card-body">
                        <h3>{localized(product.name, locale)}</h3>
                        <p>{localized(product.description, locale)}</p>
                        <div className="product-card-foot">
                          <span className="product-price numeric">
                            {t('common.price')}: {money(lowestPrice)}
                          </span>
                          <button className="product-more" onClick={() => setActive(product)}>
                            {t('landing.details')}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <section className="section section--story">
          <div className="section-inner story-inner">
            <div className="story-copy">
              <h2>{t('landing.storyTitle')}</h2>
              <p>{t('landing.storyBody')}</p>
            </div>
            <ul className="story-list">
              <li>
                <span className="story-check"><Check size={16} aria-hidden="true" /></span>
                {t('landing.storyPointOne')}
              </li>
              <li>
                <span className="story-check"><Check size={16} aria-hidden="true" /></span>
                {t('landing.storyPointTwo')}
              </li>
              <li>
                <span className="story-check"><Check size={16} aria-hidden="true" /></span>
                {t('landing.storyPointThree')}
              </li>
            </ul>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <div className="section-inner contact-inner">
            <div>
              <h2>{t('landing.contactTitle')}</h2>
              <p>{t('landing.contactBody')}</p>
              {inquiry && <p className="contact-inquiry">{inquiry}</p>}
              {!hasContact && <p className="contact-missing">{t('landing.contactMissing')}</p>}
            </div>
            <div className="contact-actions">
              {whatsappHref ? (
                <a className="btn btn--light btn--md" href={whatsappHref} target="_blank" rel="noreferrer">
                  <MessageCircle size={18} aria-hidden="true" />
                  {t('landing.whatsapp')}
                </a>
              ) : null}
              {phoneHref ? (
                <a className="btn btn--outline-light btn--md" href={phoneHref}>
                  <Phone size={18} aria-hidden="true" />
                  {t('landing.call')}
                </a>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="section-inner footer-inner">
          <BrandMark />
          <p>{t('landing.footerTagline')}</p>
          <p className="footer-meta">
            © {new Date().getFullYear()} {localized(settings.storeName, locale)} · {t('landing.footerRights')}
          </p>
        </div>
      </footer>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active ? localized(active.name, locale) : ''}
        footer={
          active ? (
            <Button variant="primary" onClick={() => askAbout(active)}>
              <MessageCircle size={16} aria-hidden="true" />
              {t('landing.askAbout')}
            </Button>
          ) : null
        }
      >
        {active && (
          <div className="product-detail">
            <div className="product-detail-art">
              <ProductArt kind={active.art} label={localized(active.name, locale)} />
            </div>
            <p>{localized(active.description, locale)}</p>
            <ul className="variant-list">
              {active.variants.map((variant) => (
                <li key={variant.id}>
                  <span>{localized(variant.name, locale)}</span>
                  <span className="numeric">{money(variant.price)}</span>
                  <span className="variant-stock">
                    {formatNumber(variant.qtyBase, locale)} {t('common.pieces')}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Modal>
    </div>
  );
}
