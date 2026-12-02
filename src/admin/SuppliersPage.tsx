import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { Button, Card, CardHeader, DataTable, Field, Input, Modal, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import type { Supplier } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

const blank: Supplier = { id: '', name: '', phone: '', notes: '' };

export function SuppliersPage() {
  const { t, notify } = useApp();
  const { data, loading } = useAsync(() => api.listSuppliers(), []);
  const [items, setItems] = useState<Supplier[] | null>(null);
  const [draft, setDraft] = useState<Supplier | null>(null);
  const rows = items ?? data ?? [];

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    const saved = { ...draft, id: draft.id || `s-${Date.now()}` };
    setItems((current) => {
      const source = current ?? data ?? [];
      return source.some((item) => item.id === saved.id)
        ? source.map((item) => (item.id === saved.id ? saved : item))
        : [...source, saved];
    });
    setDraft(null);
    notify(t('common.saved'));
  };

  const columns: Column<Supplier>[] = [
    { key: 'name', header: t('common.supplier'), render: (row) => <strong>{row.name}</strong> },
    { key: 'phone', header: t('suppliers.phone'), render: (row) => <span dir="ltr" className="ltr">{row.phone || '—'}</span> },
    { key: 'notes', header: t('suppliers.notes'), render: (row) => row.notes || '—' },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.suppliers')}
        subtitle={t('suppliers.subtitle')}
        action={<Button variant="primary" onClick={() => setDraft({ ...blank })}><Plus size={16} aria-hidden="true" />{t('suppliers.add')}</Button>}
      />
      <Card>
        {loading && !data ? <div className="skeleton-lines" /> : (
          <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} empty={t('suppliers.empty')} />
        )}
      </Card>

      <Modal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title={t('suppliers.add')}
        footer={<>
          <Button onClick={() => setDraft(null)}>{t('common.cancel')}</Button>
          <Button variant="primary" type="submit" form="supplier-form">{t('common.save')}</Button>
        </>}
      >
        {draft && (
          <form id="supplier-form" className="form-grid" onSubmit={save}>
            <Field label={t('common.supplier')} className="field--full">
              <Input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} required />
            </Field>
            <Field label={t('suppliers.phone')} className="field--full">
              <Input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
            </Field>
            <Field label={t('suppliers.notes')} className="field--full">
              <Input value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} />
            </Field>
          </form>
        )}
      </Modal>
    </div>
  );
}
