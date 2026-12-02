import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus } from 'lucide-react';
import { Badge, Button, Card, CardHeader, DataTable, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import { formatDate, localized } from '../lib/format';
import type { Invoice } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

export function SalesPage() {
  const { t, locale, money } = useApp();
  const { data, loading } = useAsync(() => api.listInvoices(), []);
  const [search, setSearch] = useState('');

  const rows = (data ?? []).filter((invoice) =>
    `${invoice.invoiceNo} ${invoice.customerName}`.toLowerCase().includes(search.toLowerCase()),
  );

  const columns: Column<Invoice>[] = [
    { key: 'no', header: t('sales.invoiceNo'), render: (row) => <strong className="table-link">{row.invoiceNo}</strong> },
    { key: 'customer', header: t('sales.customer'), render: (row) => row.customerName },
    { key: 'date', header: t('common.date'), render: (row) => formatDate(row.createdAt, locale) },
    { key: 'items', header: t('sales.items'), render: (row) => String(row.items.length) },
    {
      key: 'discount',
      header: t('common.discount'),
      align: 'end',
      render: (row) => <span className="numeric">{money(row.discountAmount)}</span>,
    },
    { key: 'total', header: t('common.total'), align: 'end', render: (row) => <strong className="numeric">{money(row.total)}</strong> },
    {
      key: 'status',
      header: t('common.status'),
      align: 'end',
      render: (row) => (
        <Badge tone={row.status === 'paid' ? 'success' : row.status === 'returned' ? 'warning' : 'danger'}>
          {t(row.status === 'paid' ? 'sales.paid' : row.status === 'returned' ? 'sales.returned' : 'sales.void')}
        </Badge>
      ),
    },
    {
      key: 'view',
      header: t('common.actions'),
      align: 'end',
      render: (row) => (
        <Link className="btn btn--secondary btn--sm" to={`/admin/invoices/${row.id}/print`}>
          <Eye size={15} aria-hidden="true" />{t('common.view')}
        </Link>
      ),
    },
  ];

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.sales')}
        subtitle={t('sales.subtitle')}
        action={
          <Link className="btn btn--primary btn--md" to="/admin/sales/new">
            <Plus size={16} aria-hidden="true" />{t('sales.new')}
          </Link>
        }
      />
      <Card>
        <CardHeader
          title={t('sales.recent')}
          action={
            <input
              className="input search-input"
              type="search"
              placeholder={t('common.search')}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label={t('common.search')}
            />
          }
        />
        {loading && !data ? (
          <div className="skeleton-lines" />
        ) : (
          <DataTable columns={columns} rows={rows} rowKey={(row) => row.id} empty={t('sales.empty')} />
        )}
      </Card>
      <p className="fine-print">{localized({ ar: 'الفواتير نقدية فقط في هذه المرحلة.', en: 'Cash payment only in this release.' }, locale)}</p>
    </div>
  );
}
