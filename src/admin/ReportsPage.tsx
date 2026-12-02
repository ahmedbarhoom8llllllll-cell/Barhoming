import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Button, Card, CardHeader, InlineStat, PageHeader } from '../components/ui';
import { api } from '../lib/api';
import { downloadCsv } from '../lib/csv';
import { formatDate, localized } from '../lib/format';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

type Period = 'daily' | 'monthly';

export function ReportsPage() {
  const { t, locale, money, settings } = useApp();
  const { data: invoices, loading } = useAsync(() => api.listInvoices(), []);
  const [period, setPeriod] = useState<Period>('daily');
  const [from, setFrom] = useState('2026-12-01');
  const [to, setTo] = useState('2026-12-31');

  const filtered = useMemo(
    () => (invoices ?? []).filter((invoice) => invoice.createdAt.slice(0, 10) >= from && invoice.createdAt.slice(0, 10) <= to),
    [invoices, from, to],
  );

  const total = filtered.reduce((sum, invoice) => sum + invoice.total, 0);
  const average = filtered.length ? total / filtered.length : 0;

  const series = useMemo(() => {
    const buckets = new Map<string, number>();
    filtered.forEach((invoice) => {
      const key = period === 'daily' ? invoice.createdAt.slice(0, 10) : invoice.createdAt.slice(0, 7);
      buckets.set(key, (buckets.get(key) ?? 0) + invoice.total);
    });
    return [...buckets.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([label, value]) => ({ label, value }));
  }, [filtered, period]);

  const max = Math.max(...series.map((point) => point.value), 1);

  const exportCsv = () => {
    downloadCsv(`barhoming-${period}-${from}-${to}.csv`, [
      [t('sales.invoiceNo'), t('sales.customer'), t('common.date'), t('common.total')],
      ...filtered.map((invoice) => [invoice.invoiceNo, invoice.customerName, formatDate(invoice.createdAt, locale), invoice.total]),
    ]);
  };

  return (
    <div className="admin-page">
      <PageHeader
        title={t('nav.reports')}
        subtitle={t('reports.subtitle')}
        action={
          <>
            <Button onClick={() => window.print()}><Printer size={16} aria-hidden="true" />{t('reports.exportPdf')}</Button>
            <Button variant="primary" onClick={exportCsv}><Download size={16} aria-hidden="true" />{t('common.export')}</Button>
          </>
        }
      />

      <Card>
        <div className="report-filters">
          <div className="segmented" role="tablist" aria-label={t('nav.reports')}>
            {(['daily', 'monthly'] as const).map((value) => (
              <button
                key={value}
                role="tab"
                aria-selected={period === value}
                className={`segment ${period === value ? 'is-active' : ''}`}
                onClick={() => setPeriod(value)}
              >
                {t(value === 'daily' ? 'reports.daily' : 'reports.monthly')}
              </button>
            ))}
          </div>
          <div className="report-dates">
            <label><span>{t('reports.from')}</span><input className="input" type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
            <label><span>{t('reports.to')}</span><input className="input" type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
          </div>
        </div>
      </Card>

      <div className="kpi-grid kpi-grid--three">
        <Card className="kpi-card"><span className="kpi-label">{t('reports.revenue')}</span><strong className="kpi-value numeric">{money(total)}</strong></Card>
        <Card className="kpi-card"><span className="kpi-label">{t('reports.invoices')}</span><strong className="kpi-value numeric">{filtered.length}</strong></Card>
        <Card className="kpi-card"><span className="kpi-label">{t('reports.average')}</span><strong className="kpi-value numeric">{money(average)}</strong></Card>
      </div>

      <Card>
        <CardHeader
          title={t('reports.chart')}
          action={<InlineStat label={localized(settings.storeName, locale)} value={t('common.total')} />}
        />
        {loading && !invoices ? <div className="skeleton-lines" /> : series.length === 0 ? (
          <p className="muted-copy">{t('common.noResults')}</p>
        ) : (
          <div className="bar-chart bar-chart--report" role="img" aria-label={t('reports.chart')}>
            {series.map((point) => (
              <div className="bar-column" key={point.label}>
                <span className="bar-value numeric">{money(point.value)}</span>
                <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.round((point.value / max) * 100)}%` }} /></div>
                <span className="bar-label">{point.label}</span>
              </div>
            ))}
          </div>
        )}
        <p className="fine-print">{t('reports.bomHint')}</p>
      </Card>
    </div>
  );
}
