import type {
  AuditEntry,
  Category,
  DashboardData,
  Invoice,
  Product,
  ReturnRecord,
  StockMovement,
  StoreSettings,
  Supplier,
} from './types';

/**
 * Empty starting state — no demo products, invoices, suppliers or movements.
 * Settings are persisted in localStorage by api.saveSettings.
 */
export const settings: StoreSettings = {
  storeName: { ar: 'برهومنز', en: 'Barhoming' },
  currency: 'SYP',
  showDualCurrency: true,
  sypPerUsd: 10000,
  lowStockDefault: 10,
  username: '',
  password: '',
  whatsapp: '',
  phone: '',
  address: { ar: '', en: '' },
  heroTitle: {
    ar: 'أشياء بسيطة، تُصنع لتدوم',
    en: 'Everyday things, made to last',
  },
  heroSubtitle: {
    ar: 'كؤوس وغلايات ومجموعات مختارة بعناية لبيتك.',
    en: 'Carefully chosen cups, kettles and sets for your home.',
  },
  primaryColor: '#2F5BEA',
  logoText: 'برهومنز',
};

export const categories: Category[] = [];
export const suppliers: Supplier[] = [];
export const products: Product[] = [];
export const invoices: Invoice[] = [];
export const movements: StockMovement[] = [];
export const returns: ReturnRecord[] = [];
export const audit: AuditEntry[] = [];

export const dashboard: DashboardData = {
  todaySales: 0,
  monthSales: 0,
  todayInvoices: 0,
  lowStockCount: 0,
  salesByDay: [],
  lowStock: [],
  recentInvoices: [],
};
