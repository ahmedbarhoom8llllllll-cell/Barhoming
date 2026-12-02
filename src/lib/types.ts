export type Locale = 'ar' | 'en';
export type CurrencyCode = 'SYP' | 'USD';
export type UnitRole = 'piece' | 'carton' | 'box';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface Category {
  id: string;
  name: LocalizedText;
  sortOrder: number;
}

export interface ProductImage {
  id: string;
  r2Key: string;
  sortOrder: number;
}

export interface ProductUnit {
  id: string;
  name: LocalizedText;
  factorToBase: number;
  isBase: boolean;
}

export interface Variant {
  id: string;
  name: LocalizedText;
  sku: string;
  qtyBase: number;
  avgCost: number;
  price: number;
  reorderLevel: number;
  hasSerials: boolean;
  serialsInStock: number;
  isActive: boolean;
}

export type ArtKind = 'cup' | 'kettle' | 'teapot' | 'mug' | 'set';

export interface Product {
  id: string;
  categoryId: string;
  name: LocalizedText;
  description: LocalizedText;
  isFeatured: boolean;
  isActive: boolean;
  art: ArtKind;
  images: ProductImage[];
  units: ProductUnit[];
  variants: Variant[];
}

export interface Supplier {
  id: string;
  name: string;
  phone: string;
  notes: string;
}

export interface StockMovement {
  id: string;
  variantId: string;
  type: 'purchase' | 'sale' | 'return' | 'adjust' | 'count';
  qtyBase: number;
  unitCost: number;
  supplierId?: string;
  invoiceId?: string;
  note: string;
  userId: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  variantId: string;
  description: LocalizedText;
  qtyBase: number;
  qtyDisplay: number;
  unitName: LocalizedText;
  unitPrice: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  customerName: string;
  discountAmount: number;
  total: number;
  paymentMethod: 'cash';
  status: 'paid' | 'returned' | 'void';
  createdBy: string;
  createdAt: string;
  items: InvoiceItem[];
}

export interface ReturnRecord {
  id: string;
  invoiceId: string;
  invoiceNo: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  userId: string;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  userId: string;
  action: string;
  entity: string;
  entityId: string;
  details: string;
  ip: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: LocalizedText;
  currency: CurrencyCode;
  showDualCurrency: boolean;
  sypPerUsd: number;
  lowStockDefault: number;
  username: string;
  password: string;
  whatsapp: string;
  phone: string;
  address: LocalizedText;
  heroTitle: LocalizedText;
  heroSubtitle: LocalizedText;
  primaryColor: string;
  logoText: string;
}

export interface DashboardData {
  todaySales: number;
  monthSales: number;
  todayInvoices: number;
  lowStockCount: number;
  salesByDay: { label: string; value: number }[];
  lowStock: { variant: Variant; product: Product }[];
  recentInvoices: Invoice[];
}

export interface CartLine {
  variantId: string;
  productName: LocalizedText;
  variantName: LocalizedText;
  unitId: string;
  unitName: LocalizedText;
  qty: number;
  factor: number;
  unitPrice: number;
  availableBase: number;
}
