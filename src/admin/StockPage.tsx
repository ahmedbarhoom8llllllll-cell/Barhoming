import { useMemo, useState, type FormEvent } from 'react';
import { ArrowDownToLine, ClipboardCheck, SlidersHorizontal } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DataTable,
  Field,
  Input,
  PageHeader,
  Select,
  type Column,
} from '../components/ui';
import { api } from '../lib/api';
import { formatDate, formatNumber, localized } from '../lib/format';
import type { Product, StockMovement, Supplier } from '../lib/types';
import { useApp } from '../state/AppContext';
import { useAsync } from '../hooks/useAsync';

type Mode = 'purchase' | 'adjust' | 'count';

export function StockPage() {
  const { t, locale, money, notify } = useApp();
  const { data: products } = useAsync(() => api.listProducts(), []);
  const { data: suppliers } = useAsync(() => api.listSuppliers(), []);
  const { data: initialMovements, loading } = useAsync(() => api.listMovements(), []);
  const [movements, setMovements] = useState<StockMovement[] | null>(null);
  const [mode, setMode] = useState<Mode>('purchase');
  const [variantId, setVariantId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [serials, setSerials] = useState('');
  const [error, setError] = useState('');

  const variants = useMemo(
    () => (products ?? []).flatMap((product) => product.variants.map((variant) => ({ product, variant }))),
    [products],
  );
  const selected = variants.find((item) => item.variant.id === variantId);
  const ledger = movements ?? initialMovements ?? [];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!selected || !quantity) return;
    const qty = Number(quantity);
    const nextQty = selected.variant.qtyBase + (mode === 'purchase' ? qty : mode === 'adjust' ? qty : qty - selected.variant.qtyBase);
    if (nextQty < 0) {
      setError(t('stock.blocked'));
      return;
    }
    const movement: StockMovement = {
      id: `m-${Date.now()}`,
      variantId: selected.variant.id,
      type: mode,
      qtyBase: mode === 'purchase' ? qty : nextQty - selected.variant.qtyBase,
      unitCost: Number(unitCost) || selected.variant.avgCost,
      supplierId: mode === 'purchase' ? supplierId || undefined : undefined,
      note: mode === 'count' ? t('stock.countHint') : serials ? `${t('sales.serial')}: ${serials}` : '',
      userId: 'owner',
      createdAt: new Date().toISOString(),
    };
    setMovements((current) => [movement, ...(current ?? initialMovements ?? [])]);
    setQuantity('');
    setSerials('');
    setError('');
    notify(t('common.saved'));
  };

  const typeLabel = (type: StockMovement['type']) =>
    t(type === 'purchase' ? 'stock.purchase' : type === 'sale' ? 'stock.sale' : type === 'return' ? 'stock.return' : type === 'count' ? 'stock.countType' : 'stock.adjustType');

  const typeTone = (type: StockMovement['type']) =>
    type === 'purchase' || type === 'return' ? 'success' as const : type === 'sale' ? 'primary' as const : 'neutral' as const;

  const columns: Column<StockMovement>[] = [
    { key: 'date', header: t('common.date'), render: (row) => formatDate(row.createdAt, locale) },
    {
      key: 'variant',
      header: t('stock.variant'),
      render: (row) => {
        const found = variants.find((item) => item.variant.id === row.variantId);
        return found ? `${localized((found.product as Product).name, locale)} · ${localized(found.variant.name, locale)}` : row.variantId;
      },
    },
    { key: 'type', header: t('common.type'), render: (row) => <Badge tone={typeTone(row.type)}>{typeLabel(row.type)}</Badge> },
    { key: 'qty', header: t('common.quantity'), align: 'end', render: (row) => <span className="numeric">{row.qtyBase > 0 ? '+' : ''}{formatNumber(row.qtyBase, locale)}</span> },
    { key: 'cost', header: t('common.cost'), align: 'end', render: (row) => <span className="numeric">{money(row.unitCost)}</span> },
    {
      key: 'supplier',
      header: t('common.supplier'),
      render: (row) => (suppliers ?? []).find((supplier: Supplier) => supplier.id === row.supplierId)?.name ?? '—',
    },
    { key: 'note', header: t('common.note'), render: (row) => row.note || '—' },
  ];

  return (
    <div className="admin-page">
      <PageHeader title={t('nav.stock')} subtitle={t('stock.subtitle')} />

      <div className="stock-layout">
        <Card>
          <CardHeader title={t('stock.ledger')} />
          <div className="segmented" role="tablist" aria-label={t('nav.stock')}>
            {([
              ['purchase', t('stock.stockIn'), ArrowDownToLine],
              ['adjust', t('stock.adjust'), SlidersHorizontal],
              ['count', t('stock.count'), ClipboardCheck],
            ] as const).map(([value, label, Icon]) => (
              <button
                key={value}
                role="tab"
                aria-selected={mode === value}
                className={`segment ${mode === value ? 'is-active' : ''}`}
                onClick={() => { setMode(value); setError(''); }}
              >
                <Icon size={16} aria-hidden="true" />{label}
              </button>
            ))}
          </div>

          <form className="stock-form" onSubmit={submit}>
            <Field label={t('stock.variant')}>
              <Select value={variantId} onChange={(event) => { setVariantId(event.target.value); setError(''); }} required>
                <option value="">{t('sales.selectItem')}</option>
                {variants.map(({ product, variant }) => (
                  <option key={variant.id} value={variant.id}>
                    {localized(product.name, locale)} — {localized(variant.name, locale)}
                  </option>
                ))}
              </Select>
            </Field>

            {mode === 'purchase' && (
              <Field label={t('common.supplier')} hint={t('suppliers.subtitle')}>
                <Select value={supplierId} onChange={(event) => setSupplierId(event.target.value)}>
                  <option value="">{t('common.optional')}</option>
                  {(suppliers ?? []).map((supplier) => (
                    <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                  ))}
                </Select>
              </Field>
            )}

            <div className="form-grid form-grid--two">
              <Field label={t('stock.qty')}>
                <Input type="number" min="1" value={quantity} onChange={(event) => { setQuantity(event.target.value); setError(''); }} required />
              </Field>
              <Field label={t('stock.unitCost')} hint={t('stock.avgCost')}>
                <Input type="number" min="0" value={unitCost} onChange={(event) => setUnitCost(event.target.value)} />
              </Field>
            </div>

            {selected?.variant.hasSerials && (
              <Field label={t('sales.serial')} hint={t('sales.serialHint')}>
                <Input value={serials} onChange={(event) => setSerials(event.target.value)} />
              </Field>
            )}

            {selected && (
              <p className="stock-current">
                {t('sales.available')}: <strong className="numeric">{formatNumber(selected.variant.qtyBase, locale)}</strong> {t('common.pieces')}
              </p>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}

            <Button type="submit" variant="primary">{t('stock.record')}</Button>
          </form>
        </Card>

        <Card>
          <CardHeader title={t('stock.ledger')} subtitle={t('stock.subtitle')} />
          {loading && !movements ? (
            <div className="skeleton-lines" />
          ) : (
            <DataTable columns={columns} rows={ledger} rowKey={(row) => row.id} empty={t('stock.empty')} />
          )}
        </Card>
      </div>
    </div>
  );
}
