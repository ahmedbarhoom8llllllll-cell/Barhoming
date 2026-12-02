import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardHeader, Field, Input, PageHeader, Select } from '../components/ui';
import { api } from '../lib/api';
import { formatNumber, localized } from '../lib/format';
import type { Invoice, Product } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

interface DraftLine {
  key: string;
  variantId: string;
  unitIndex: number;
  qty: number;
  serials: string;
}

export function NewInvoicePage() {
  const { t, locale, money, notify } = useApp();
  const { data: products } = useAsync(() => api.listProducts(), []);
  const [customer, setCustomer] = useState('');
  const [discount, setDiscount] = useState(0);
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const catalog = useMemo(
    () => (products ?? []).flatMap((product: Product) => product.variants.map((variant) => ({ product, variant }))),
    [products],
  );

  const computed = lines.map((line) => {
    const found = catalog.find((item) => item.variant.id === line.variantId);
    const unit = found?.product.units[line.unitIndex];
    const factor = unit?.factorToBase ?? 1;
    const qtyBase = line.qty * factor;
    return {
      line,
      found,
      unit,
      qtyBase,
      lineTotal: qtyBase * (found?.variant.price ?? 0),
    };
  });

  const subtotal = computed.reduce((sum, row) => sum + row.lineTotal, 0);
  const total = Math.max(0, subtotal - discount);

  const addLine = () => {
    setLines((current) => [...current, { key: String(Date.now()), variantId: '', unitIndex: 0, qty: 1, serials: '' }]);
  };

  const updateLine = (key: string, patch: Partial<DraftLine>) => {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
    setError('');
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!computed.length || computed.some((row) => !row.found)) return;

    const taken = new Map<string, number>();
    for (const row of computed) {
      const existing = taken.get(row.line.variantId) ?? 0;
      taken.set(row.line.variantId, existing + row.qtyBase);
      if (row.qtyBase + existing > row.found!.variant.qtyBase) {
        setError(t('sales.blocked'));
        return;
      }
      if (row.found!.variant.hasSerials) {
        const needed = row.qtyBase;
        const supplied = row.line.serials.split(/[\n,]/).map((value) => value.trim()).filter(Boolean).length;
        if (supplied < needed) {
          setError(t('sales.serialHint'));
          return;
        }
      }
    }

    const invoice: Invoice = {
      id: `i-${Date.now()}`,
      invoiceNo: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      customerName: customer || t('common.optional'),
      discountAmount: discount,
      total,
      paymentMethod: 'cash',
      status: 'paid',
      createdBy: 'owner',
      createdAt: new Date().toISOString(),
      items: computed.map((row) => ({
        id: `ii-${row.line.key}`,
        variantId: row.line.variantId,
        description: row.found!.product.name,
        qtyBase: row.qtyBase,
        qtyDisplay: row.line.qty,
        unitName: row.unit!.name,
        unitPrice: row.found!.variant.price,
        lineTotal: row.lineTotal,
      })),
    };
    sessionStorage.setItem('barhoming.lastInvoice', JSON.stringify(invoice));
    notify(t('sales.created'));
    navigate(`/admin/invoices/${invoice.id}/print`);
  };

  return (
    <div className="admin-page">
      <PageHeader title={t('sales.new')} subtitle={t('sales.subtitle')} />

      <form onSubmit={submit} className="invoice-layout">
        <Card>
          <CardHeader title={t('sales.items')} action={<Button type="button" onClick={addLine}><Plus size={15} aria-hidden="true" />{t('sales.addItem')}</Button>} />
          <div className="invoice-lines">
            {lines.length === 0 && <p className="muted-copy">{t('sales.selectItem')}</p>}
            {lines.map((line) => {
              const found = catalog.find((item) => item.variant.id === line.variantId);
              const row = computed.find((item) => item.line.key === line.key)!;
              return (
                <div className="invoice-line" key={line.key}>
                  <Field label={t('sales.selectItem')}>
                    <Select value={line.variantId} onChange={(event) => updateLine(line.key, { variantId: event.target.value, unitIndex: 0 })} required>
                      <option value="">{t('sales.selectItem')}</option>
                      {catalog.map(({ product, variant }) => (
                        <option key={variant.id} value={variant.id}>
                          {localized(product.name, locale)} — {localized(variant.name, locale)}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  {found && (
                    <Field label={t('common.unit')}>
                      <Select value={line.unitIndex} onChange={(event) => updateLine(line.key, { unitIndex: Number(event.target.value) })}>
                        {found.product.units.map((unit, index) => (
                          <option key={unit.id} value={index}>{localized(unit.name, locale)}</option>
                        ))}
                      </Select>
                    </Field>
                  )}
                  <Field label={t('common.quantity')}>
                    <Input type="number" min="1" value={line.qty} onChange={(event) => updateLine(line.key, { qty: Number(event.target.value) })} />
                  </Field>
                  {found?.variant.hasSerials && (
                    <Field label={t('sales.serial')} hint={t('sales.serialHint')}>
                      <Input value={line.serials} onChange={(event) => updateLine(line.key, { serials: event.target.value })} />
                    </Field>
                  )}
                  <div className="invoice-line-foot">
                    <span className="muted-copy numeric">
                      {t('sales.available')}: {formatNumber(row.found?.variant.qtyBase ?? 0, locale)}
                    </span>
                    <strong className="numeric">{money(row.lineTotal)}</strong>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setLines((current) => current.filter((item) => item.key !== line.key))} aria-label={t('common.delete')}>
                      <Trash2 size={15} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title={t('sales.confirm')} />
          <div className="form-grid">
            <Field label={t('sales.customer')}>
              <Input value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder={t('common.optional')} />
            </Field>
            <Field label={t('sales.discount')}>
              <Input type="number" min="0" value={discount} onChange={(event) => setDiscount(Number(event.target.value))} />
            </Field>
          </div>
          <div className="totals">
            <div><span>{t('sales.subtotal')}</span><strong className="numeric">{money(subtotal)}</strong></div>
            <div><span>{t('common.discount')}</span><strong className="numeric">− {money(discount)}</strong></div>
            <div className="totals-grand"><span>{t('common.total')}</span><strong className="numeric">{money(total)}</strong></div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button type="submit" variant="primary" className="full-width">{t('sales.create')}</Button>
        </Card>
      </form>
    </div>
  );
}
