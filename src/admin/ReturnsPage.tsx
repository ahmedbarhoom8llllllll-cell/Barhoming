import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Badge, Button, Card, CardHeader, DataTable, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import type { ReturnRecord } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

export function ReturnsPage() {
  const { t, locale, notify } = useApp();
  const { data, loading } = useAsync(() => api.listReturns(), []);
  const [items, setItems] = useState<ReturnRecord[] | null>(null);
  const rows = items ?? data ?? [];

  const decide = async (id: string, decision: 'approved' | 'rejected') => {
    await api.decideReturn(id, decision);
    setItems((current) => (current ?? rows).map((item) => (item.id === id ? { ...item, status: decision } : item)));
    notify(t('common.saved'));
  };

  const columns: Column<ReturnRecord>[] = [
    { key: 'no', header: t('sales.invoiceNo'), render: (row) => <strong className="numeric" dir="ltr">{row.invoiceNo}</strong> },
    { key: 'date', header: t('common.date'), render: (row) => formatDate(row.createdAt, locale) },
    { key: 'reason', header: t('returns.reason'), render: (row) => row.reason },
    {
      key: 'status',
      header: t('common.status'),
      render: (row) => (
        <Badge tone={row.status === 'approved' ? 'success' : row.status === 'rejected' ? 'danger' : 'warning'}>
          {t(row.status === 'approved' ? 'returns.approved' : row.status === 'rejected' ? 'returns.rejected' : 'returns.pending')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: t('common.actions'),
      align: 'end',
      render: (row) => row.status === 'pending' ? (
        <span className="row-actions">
          <Button size="sm" variant="primary" onClick={() => void decide(row.id, 'approved')} aria-label={t('returns.approve')}>
            <Check size={15} aria-hidden="true" />{t('returns.approve')}
          </Button>
          <Button size="sm" variant="danger" onClick={() => void decide(row.id, 'rejected')} aria-label={t('returns.reject')}>
            <X size={15} aria-hidden="true" />
          </Button>
        </span>
      ) : '—',
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader title={t('nav.returns')} subtitle={t('returns.subtitle')} />
      <Card>
        <CardHeader title={t('returns.pending')} />
        {loading && !data ? <div className="skeleton-lines" /> : (
          <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} empty={t('returns.empty')} />
        )}
      </Card>
    </div>
  );
}
