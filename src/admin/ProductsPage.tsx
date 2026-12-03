import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  DataTable,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  type Column,
} from '../components/ui';
import { api } from '../lib/api';
import { formatNumber, localized } from '../lib/format';
import { readFileAsDataURL } from '../lib/image';
import type { Category, Product, Variant } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

const emptyProduct = (categoryId: string): Product => ({
  id: '',
  categoryId,
  name: { ar: '', en: '' },
  // keep signature stable; categoryId param still passed
  description: { ar: '', en: '' },
  isFeatured: false,
  isActive: true,
  art: 'cup',
  images: [],
  units: [
    { id: 'u-piece', name: { ar: 'قطعة', en: 'Piece' }, factorToBase: 1, isBase: true },
    { id: 'u-carton', name: { ar: 'كرتون', en: 'Carton' }, factorToBase: 12, isBase: false },
  ],
  variants: [],
});

export function ProductsPage() {
  const { t, locale, notify } = useApp();
  const { data: products, loading } = useAsync(() => api.listProducts(), []);
  const { data: categories } = useAsync(() => api.listCategories(), []);
  const [items, setItems] = useState<Product[] | null>(null);
  const [draft, setDraft] = useState<Product | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);

  const list = items ?? products ?? [];
  const categoryById = useMemo(
    () => new Map((categories ?? []).map((category) => [category.id, category])),
    [categories],
  );

  const openNew = () => {
    setPhotos([]);
    setDraft(emptyProduct(''));
  };

  const openEdit = (product: Product) => {
    setPhotos(product.images.map((image) => image.r2Key));
    setDraft(structuredClone(product));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const arName = draft.name.ar.trim() || draft.name.en.trim();
    const enName = draft.name.en.trim() || draft.name.ar.trim();
    const saved: Product = {
      ...draft,
      id: draft.id || `p-${Date.now()}`,
      name: { ar: arName, en: enName },
      images: photos.map((key, index) => ({ id: `img-${index}`, r2Key: key, sortOrder: index })),
      variants: draft.variants.map((variant) => ({ ...variant, id: variant.id || `v-${Date.now()}` })),
    };
    const savedItem = await api.saveProduct(saved);
    setItems((current) => {
      const source = current ?? products ?? [];
      return source.some((item) => item.id === savedItem.id)
        ? source.map((item) => (item.id === savedItem.id ? savedItem : item))
        : [...source, savedItem];
    });
    setDraft(null);
    notify(t('common.saved'));
  };

  const remove = async (id: string) => {
    await api.deleteProduct(id);
    setItems((current) => (current ?? products ?? []).filter((item) => item.id !== id));
    notify(t('common.saved'));
  };

  const addVariant = () => {
    setDraft((current) => {
      if (!current) return current;
      const variant: Variant = {
        id: '',
        name: { ar: '', en: '' },
        sku: '',
        qtyBase: 0,
        avgCost: 0,
        price: 0,
        reorderLevel: 5,
        hasSerials: false,
        serialsInStock: 0,
        isActive: true,
      };
      return { ...current, variants: [...current.variants, variant] };
    });
  };

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: t('common.nameAr'),
      render: (row) => (
        <span className="cell-main">
          <strong>{localized(row.name, locale)}</strong>
          <small>{row.variants.length} {t('products.variants')}</small>
        </span>
      ),
    },
    {
      key: 'category',
      header: t('products.category'),
      render: (row) => localized(categoryById.get(row.categoryId)?.name ?? { ar: '—', en: '—' }, locale),
    },
    {
      key: 'stock',
      header: t('common.quantity'),
      align: 'end',
      render: (row) => <span className="numeric">{formatNumber(row.variants.reduce((sum, v) => sum + v.qtyBase, 0), locale)}</span>,
    },
    {
      key: 'featured',
      header: t('products.featured'),
      align: 'end',
      render: (row) => <Badge tone={row.isFeatured ? 'primary' : 'neutral'}>{row.isFeatured ? t('common.active') : t('common.inactive')}</Badge>,
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'end',
      render: (row) => (
        <span className="row-actions">
          <Button size="sm" variant="ghost" onClick={() => openEdit(row)} aria-label={`${t('common.edit')} ${localized(row.name, locale)}`}>
            <Pencil size={15} aria-hidden="true" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void remove(row.id)} aria-label={`${t('common.delete')} ${localized(row.name, locale)}`}>
            <Trash2 size={15} aria-hidden="true" />
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.products')}
        subtitle={t('products.subtitle')}
        action={<Button variant="primary" onClick={openNew}><Plus size={16} aria-hidden="true" />{t('products.add')}</Button>}
      />

      <Card>
        {loading && !items ? <div className="skeleton-lines" /> : (
          <DataTable columns={columns} rows={list} rowKey={(row) => row.id} empty={t('products.empty')} />
        )}
      </Card>

      <Modal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.id ? t('products.edit') : t('products.add')}
        wide
        footer={
          <>
            <Button onClick={() => setDraft(null)}>{t('common.cancel')}</Button>
            <Button variant="primary" type="submit" form="product-form">{t('common.save')}</Button>
          </>
        }
      >
        {draft && (
          <form id="product-form" className="form-grid" onSubmit={(event) => void save(event)}>
            <Field label={t('common.nameAr')}>
              <Input value={draft.name.ar} onChange={(e) => setDraft({ ...draft, name: { ...draft.name, ar: e.target.value } })} />
            </Field>
            <Field label={t('common.nameEn')}>
              <Input value={draft.name.en} onChange={(e) => setDraft({ ...draft, name: { ...draft.name, en: e.target.value } })} />
            </Field>
            <Field label={t('products.category')} hint={<Link className="text-link" to="/admin/categories">{t('products.manageCategories')}</Link>}>
              <Select value={draft.categoryId} onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}>
                <option value="">{t('products.noCategory')}</option>
                {(categories ?? []).map((category: Category) => (
                  <option key={category.id} value={category.id}>{localized(category.name, locale)}</option>
                ))}
              </Select>
            </Field>
            <Field
              label={t('products.photos')}
              hint={`${t('products.photosHint')} (${photos.length}/3) ${t('products.photoLocalNote')}`}
              className="field--full"
            >
              <label className="upload-box">
                <ImagePlus size={18} aria-hidden="true" />
                <span>{photos.length ? `${photos.length}/3` : t('common.add')}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []).slice(0, 3);
                    void Promise.all(files.map((file) => readFileAsDataURL(file))).then((urls) =>
                      setPhotos(urls.slice(0, 3)),
                    );
                  }}
                />
              </label>
              {photos.length > 0 && (
                <div className="photo-previews">
                  {photos.map((src, index) => (
                    <div className="photo-preview" key={index}>
                      <img src={src} alt="" />
                      <button type="button" className="photo-remove" aria-label={t('common.delete')} onClick={() => setPhotos(photos.filter((_, i) => i !== index))}>×</button>
                    </div>
                  ))}
                </div>
              )}
            </Field>
            <label className="checkbox-row checkbox-row--full">
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(e) => setDraft({ ...draft, isFeatured: e.target.checked })}
              />
              <span>{t('products.featured')}</span>
            </label>

            <div className="form-section-title">{t('products.variants')}</div>
            {draft.variants.map((variant, index) => (
              <div className="variant-editor" key={variant.id || `new-${index}`}>
                <Field label={t('common.nameAr')}>
                  <Input value={variant.name.ar} onChange={(e) => {
                    const next = [...draft.variants];
                    next[index] = { ...variant, name: { ...variant.name, ar: e.target.value } };
                    setDraft({ ...draft, variants: next });
                  }} />
                </Field>
                <Field label={t('common.nameEn')}>
                  <Input value={variant.name.en} onChange={(e) => {
                    const next = [...draft.variants];
                    next[index] = { ...variant, name: { ...variant.name, en: e.target.value } };
                    setDraft({ ...draft, variants: next });
                  }} />
                </Field>
                <Field label={t('common.sku')}>
                  <Input value={variant.sku} onChange={(e) => {
                    const next = [...draft.variants];
                    next[index] = { ...variant, sku: e.target.value };
                    setDraft({ ...draft, variants: next });
                  }} />
                </Field>
                <Field label={t('common.price')}>
                  <Input type="number" min="0" value={variant.price} onChange={(e) => {
                    const next = [...draft.variants];
                    next[index] = { ...variant, price: Number(e.target.value) };
                    setDraft({ ...draft, variants: next });
                  }} />
                </Field>
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={variant.hasSerials}
                    onChange={(e) => {
                      const next = [...draft.variants];
                      next[index] = { ...variant, hasSerials: e.target.checked };
                      setDraft({ ...draft, variants: next });
                    }}
                  />
                  <span>{t('products.serialHint')}</span>
                </label>
              </div>
            ))}
            <Button type="button" onClick={addVariant}>
              <Plus size={15} aria-hidden="true" />{t('products.addVariant')}
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
