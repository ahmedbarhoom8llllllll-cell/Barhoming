import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CircleAlert, Clock3, TrendingUp } from 'lucide-react';
import { Badge, Card, CardHeader, DataTable, InlineStat, PageHeader, type Column } from '../components/ui';
import { api } from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { formatNumber, formatTime, localized } from '../lib/format';
import type { DashboardData, Invoice } from '../lib/types';
import { useApp } from '../state/AppContext';

export function DashboardPage() {
  const { t, locale, money, notify } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    void api.getDashboard().then(setData);
  }, [tick]);

  useEffect(() => {
    // Same channel the WebSocket broadcast uses; this is the polling fallback.
    const id = window.setInterval(() => setTick((value) => value + 1), 30000);
    return () => window.clearInterval(id);
  }, []);

  const columns: Column<Invoice>[] = [
    {
      key: 'no',
      header: t('sales.invoiceNo'),
      render: (row) => (
        <Link className="table-link" to={`/admin/invoices/${row.id}/print`}>
          {row.invoiceNo}
        </Link>
      ),
    },
    { key: 'customer', header: t('sales.customer'), render: (row) => row.customerName },
    {
      key: 'time',
      header: t('common.date'),
      render: (row) => (
        <span className="with-icon"><Clock3 size={14} aria-hidden="true" />{formatTime(row.createdAt, locale)}</span>
      ),
    },
    {
      key: 'total',
      header: t('common.total'),
      align: 'end',
      render: (row) => <strong className="numeric">{money(row.total)}</strong>,
    },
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
  ];

  const exportLowStock = () => {
    if (!data) return;
    downloadCsv('low-stock.csv', [
      ['SKU', locale === 'ar' ? 'المنتج' : 'Product', locale === 'ar' ? 'الكمية' : 'Quantity', locale === 'ar' ? 'حد إعادة الطلب' : 'Reorder level'],
      ...data.lowStock.map(({ variant, product }) => [
        variant.sku,
        localized(product.name, locale),
        variant.qtyBase,
        variant.reorderLevel,
      ]),
    ]);
    notify(t('common.export'));
  };

  const maxDay = Math.max(...(data?.salesByDay.map((point) => point.value) ?? [1]), 1);

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.dashboard')}
        subtitle={t('dashboard.subtitle')}
        action={
          <button className="btn btn--secondary btn--md" onClick={exportLowStock}>
            {t('common.export')}
          </button>
        }
      />

      {!data ? (
        <div className="kpi-grid">
          {[0, 1, 2, 3].map((index) => (
            <Card key={index} className="skeleton-card"><div className="skeleton-lines" /></Card>
          ))}
        </div>
      ) : (
        <>
          <div className="kpi-grid">
            <Card className="kpi-card kpi-card--primary">
              <span className="kpi-icon"><TrendingUp size={18} aria-hidden="true" /></span>
              <span className="kpi-label">{t('dashboard.todaySales')}</span>
              <strong className="kpi-value numeric">{money(data.todaySales)}</strong>
              <span className="kpi-foot">{t('dashboard.updated')}</span>
            </Card>
            <Card className="kpi-card">
              <span className="kpi-icon"><TrendingUp size={18} aria-hidden="true" /></span>
              <span className="kpi-label">{t('dashboard.monthSales')}</span>
              <strong className="kpi-value numeric">{money(data.monthSales)}</strong>
              <span className="kpi-foot">{t('common.month')}</span>
            </Card>
            <Card className="kpi-card">
              <span className="kpi-icon"><Clock3 size={18} aria-hidden="true" /></span>
              <span className="kpi-label">{t('dashboard.invoicesToday')}</span>
              <strong className="kpi-value numeric">{formatNumber(data.todayInvoices, locale)}</strong>
              <span className="kpi-foot">{t('common.today')}</span>
            </Card>
            <Card className="kpi-card">
              <span className="kpi-icon kpi-icon--warning"><CircleAlert size={18} aria-hidden="true" /></span>
              <span className="kpi-label">{t('dashboard.lowStock')}</span>
              <strong className="kpi-value numeric">{formatNumber(data.lowStockCount, locale)}</strong>
              <Link className="kpi-foot table-link" to="/admin/stock">{t('dashboard.viewAll')}</Link>
            </Card>
          </div>

          <div className="dashboard-grid">
            <Card>
              <CardHeader
                title={t('dashboard.trend')}
                action={<InlineStat label={t('dashboard.live')} value={t('dashboard.polling')} />}
              />
              <div className="bar-chart" role="img" aria-label={t('dashboard.trend')}>
                {data.salesByDay.map((point) => (
                  <div className="bar-column" key={point.label}>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ height: `${Math.round((point.value / maxDay) * 100)}%` }}
                        title={money(point.value)}
                      />
                    </div>
                    <span className="bar-label">{point.label}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title={t('dashboard.lowStock')} action={<Badge tone="warning">{data.lowStockCount}</Badge>} />
              {data.lowStock.length === 0 ? (
                <p className="muted-copy">{t('dashboard.noLowStock')}</p>
              ) : (
                <ul className="low-stock-list">
                  {data.lowStock.map(({ variant, product }) => (
                    <li key={variant.id}>
                      <span>
                        <strong>{localized(product.name, locale)}</strong>
                        <small>{localized(variant.name, locale)} · {variant.sku}</small>
                      </span>
                      <span className="low-stock-values numeric">
                        <strong>{formatNumber(variant.qtyBase, locale)}</strong>
                        <small>{t('dashboard.reorder')}: {formatNumber(variant.reorderLevel, locale)}</small>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card>
            <CardHeader
              title={t('dashboard.recent')}
              action={
                <Link className="text-link" to="/admin/sales">
                  {t('dashboard.viewAll')} <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              }
            />
            <DataTable columns={columns} rows={data.recentInvoices} rowKey={(row) => row.id} empty={t('dashboard.noInvoices')} />
          </Card>
        </>
      )}
    </div>
  );
}
