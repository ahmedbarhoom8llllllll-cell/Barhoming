import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Printer } from 'lucide-react';
import { Button } from '../components/ui';
import { api } from '../lib/api';
import { formatDate, localized } from '../lib/format';
import type { Invoice } from '../lib/types';
import { useApp } from '../state/AppContext';

export function InvoicePrintPage() {
  const { id } = useParams();
  const { t, locale, money, settings } = useApp();
  const BackArrow = locale === 'ar' ? ArrowRight : ArrowLeft;
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  useEffect(() => {
    const cached = sessionStorage.getItem('barhoming.lastInvoice');
    if (cached && id) {
      const parsed = JSON.parse(cached) as Invoice;
      if (parsed.id === id) {
        setInvoice(parsed);
        return;
      }
    }
    void api.listInvoices().then((items) => setInvoice(items.find((item) => item.id === id) ?? null));
  }, [id]);

  if (!invoice) return <div className="admin-page"><p className="muted-copy">{t('common.loading')}</p></div>;

  return (
    <div className="admin-page print-page">
      <div className="print-toolbar no-print">
        <Link className="btn btn--secondary btn--md" to="/admin/sales">
          <BackArrow size={16} aria-hidden="true" />{t('nav.sales')}
        </Link>
        <Button variant="primary" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" />{t('common.print')}
        </Button>
      </div>

      <article className="invoice-paper">
        <header className="invoice-head">
          <div>
            <h1>{localized(settings.storeName, locale)}</h1>
            <p>{localized(settings.address, locale)}</p>
            {settings.phone && <p dir="ltr" className="ltr">{settings.phone}</p>}
          </div>
          <div className="invoice-head-right">
            <h2>{t('print.invoice')}</h2>
            <p className="numeric" dir="ltr">{invoice.invoiceNo}</p>
            <p>{formatDate(invoice.createdAt, locale)}</p>
          </div>
        </header>

        <div className="invoice-meta">
          <div>
            <span className="invoice-meta-label">{t('print.billTo')}</span>
            <strong>{invoice.customerName}</strong>
          </div>
          <div>
            <span className="invoice-meta-label">{t('common.status')}</span>
            <strong>{t('sales.paid')}</strong>
          </div>
        </div>

        <table className="invoice-table">
          <thead>
            <tr>
              <th>{t('print.item')}</th>
              <th>{t('common.unit')}</th>
              <th className="is-end">{t('common.quantity')}</th>
              <th className="is-end">{t('common.price')}</th>
              <th className="is-end">{t('print.amount')}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id}>
                <td>{localized(item.description, locale)}</td>
                <td>{localized(item.unitName, locale)}</td>
                <td className="is-end numeric">{item.qtyDisplay}</td>
                <td className="is-end numeric">{money(item.unitPrice)}</td>
                <td className="is-end numeric">{money(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="invoice-totals">
          <div><span>{t('print.subtotal')}</span><strong className="numeric">{money(invoice.items.reduce((sum, item) => sum + item.lineTotal, 0))}</strong></div>
          <div><span>{t('common.discount')}</span><strong className="numeric">− {money(invoice.discountAmount)}</strong></div>
          <div className="invoice-total-grand"><span>{t('print.total')}</span><strong className="numeric">{money(invoice.total)}</strong></div>
        </div>

        <footer className="invoice-foot">
          <p>{t('print.cash')}</p>
          <p>{t('print.thanks')}</p>
        </footer>
      </article>
    </div>
  );
}
