import * as mock from './mock';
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
 * Frontend-facing API contract. Every method is async so the mock-backed
 * implementation can be replaced with `fetch('/api/...')` calls to the Hono
 * Pages Functions without touching a single component.
 */
const SETTINGS_KEY = 'barhoming.settings';
const CATEGORIES_KEY = 'barhoming.categories';
const PRODUCTS_KEY = 'barhoming.products';
const SUPPLIERS_KEY = 'barhoming.suppliers';

function readJson<T>(key: string, fallback: T): T {
  const stored = localStorage.getItem(key);
  if (!stored) return fallback;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export const api = {
  async getSettings(): Promise<StoreSettings> {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      try {
        return { ...mock.settings, ...(JSON.parse(stored) as Partial<StoreSettings>) };
      } catch {
        return mock.settings;
      }
    }
    return mock.settings;
  },

  async saveSettings(next: StoreSettings): Promise<StoreSettings> {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    Object.assign(mock.settings, next);
    return mock.settings;
  },

  async getDashboard(): Promise<DashboardData> {
    return mock.dashboard;
  },

  /* Categories ---------------------------------------------------------- */

  async listCategories(): Promise<Category[]> {
    return readJson<Category[]>(CATEGORIES_KEY, mock.categories).sort((a, b) => a.sortOrder - b.sortOrder);
  },

  async saveCategory(category: Category): Promise<Category> {
    const list = readJson<Category[]>(CATEGORIES_KEY, mock.categories);
    const next = list.some((item) => item.id === category.id)
      ? list.map((item) => (item.id === category.id ? category : item))
      : [...list, category];
    writeJson(CATEGORIES_KEY, next);
    return category;
  },

  async deleteCategory(id: string): Promise<void> {
    const list = readJson<Category[]>(CATEGORIES_KEY, mock.categories).filter((item) => item.id !== id);
    writeJson(CATEGORIES_KEY, list);
  },

  /* Products ------------------------------------------------------------ */

  async listProducts(): Promise<Product[]> {
    return readJson<Product[]>(PRODUCTS_KEY, mock.products);
  },

  async saveProduct(product: Product): Promise<Product> {
    const list = readJson<Product[]>(PRODUCTS_KEY, mock.products);
    const next = list.some((item) => item.id === product.id)
      ? list.map((item) => (item.id === product.id ? product : item))
      : [...list, product];
    writeJson(PRODUCTS_KEY, next);
    return product;
  },

  async deleteProduct(id: string): Promise<void> {
    const list = readJson<Product[]>(PRODUCTS_KEY, mock.products).filter((item) => item.id !== id);
    writeJson(PRODUCTS_KEY, list);
  },

  async listFeatured(): Promise<Product[]> {
    const products = readJson<Product[]>(PRODUCTS_KEY, mock.products);
    return products.filter((product) => product.isFeatured && product.isActive);
  },

  /* Suppliers ----------------------------------------------------------- */

  async listSuppliers(): Promise<Supplier[]> {
    return readJson<Supplier[]>(SUPPLIERS_KEY, mock.suppliers);
  },

  async saveSupplier(supplier: Supplier): Promise<Supplier> {
    const list = readJson<Supplier[]>(SUPPLIERS_KEY, mock.suppliers);
    const next = list.some((item) => item.id === supplier.id)
      ? list.map((item) => (item.id === supplier.id ? supplier : item))
      : [...list, supplier];
    writeJson(SUPPLIERS_KEY, next);
    return supplier;
  },

  async listInvoices(): Promise<Invoice[]> {
    return mock.invoices;
  },

  async listMovements(): Promise<StockMovement[]> {
    return mock.movements;
  },

  async listReturns(): Promise<ReturnRecord[]> {
    return mock.returns;
  },

  async listAudit(): Promise<AuditEntry[]> {
    return mock.audit;
  },

  async decideReturn(id: string, decision: 'approved' | 'rejected'): Promise<void> {
    const record = mock.returns.find((item) => item.id === id);
    if (record) record.status = decision;
  },
};
