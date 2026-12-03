import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardHeader, DataTable, Field, Input, Modal, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import type { Category } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

const blank: Category = { id: '', name: { ar: '', en: '' }, sortOrder: 0 };

export function CategoriesPage() {
  const { t, notify } = useApp();
  const { data, loading } = useAsync(() => api.listCategories(), []);
  const [items, setItems] = useState<Category[] | null>(null);
  const [draft, setDraft] = useState<Category | null>(null);
  const rows = items ?? data ?? [];

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const saved: Category = { ...draft, id: draft.id || `c-${Date.now()}` };
    const savedItem = await api.saveCategory(saved);
    setItems((current) => {
      const source = current ?? data ?? [];
      return source.some((item) => item.id === savedItem.id)
        ? source.map((item) => (item.id === savedItem.id ? savedItem : item))
        : [...source, savedItem];
    });
    setDraft(null);
    notify(t('common.saved'));
  };

  const remove = async (id: string) => {
    await api.deleteCategory(id);
    setItems((current) => (current ?? data ?? []).filter((item) => item.id !== id));
    notify(t('common.saved'));
  };

  const columns: Column<Category>[] = [
    { key: 'ar', header: t('common.nameAr'), render: (row) => <strong>{row.name.ar}</strong> },
    { key: 'en', header: t('common.nameEn'), render: (row) => row.name.en || '—' },
    { key: 'sort', header: t('categories.sort'), render: (row) => row.sortOrder },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'end',
      render: (row) => (
        <span className="row-actions">
          <Button size="sm" variant="ghost" onClick={() => setDraft({ ...row })} aria-label={t('common.edit')}>
            <Pencil size={15} aria-hidden="true" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => void remove(row.id)} aria-label={t('common.delete')}>
            <Trash2 size={15} aria-hidden="true" />
          </Button>
        </span>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.categories')}
        subtitle={t('categories.subtitle')}
        action={<Button variant="primary" onClick={() => setDraft({ ...blank })}><Plus size={16} aria-hidden="true" />{t('categories.add')}</Button>}
      />
      <Card>
        <CardHeader title={t('nav.categories')} />
        {loading && !data ? <div className="skeleton-lines" /> : (
          <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} empty={t('categories.empty')} />
        )}
      </Card>

      <Modal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={draft?.id ? t('common.edit') : t('categories.add')}
        footer={<>
          <Button onClick={() => setDraft(null)}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" form="category-form">{t('common.save')}</Button>
        </>}
      >
        {draft && (
          <form id="category-form" className="form-grid" onSubmit={(event) => void save(event)}>
            <Field label={t('common.nameAr')} className="field--full">
              <Input value={draft.name.ar} onChange={(event) => setDraft({ ...draft, name: { ...draft.name, ar: event.target.value } })} required />
            </Field>
            <Field label={t('common.nameEn')} className="field--full">
              <Input value={draft.name.en} onChange={(event) => setDraft({ ...draft, name: { ...draft.name, en: event.target.value } })} />
            </Field>
            <Field label={t('categories.sort')} className="field--full">
              <Input type="number" value={draft.sortOrder} onChange={(event) => setDraft({ ...draft, sortOrder: Number(event.target.value) })} />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
