import * as mock from './mock';
import type {
  AuditEntry,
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
export const api = {
  async getSettings(): Promise<StoreSettings> {
    return mock.settings;
  },

  async saveSettings(next: StoreSettings): Promise<StoreSettings> {
    Object.assign(mock.settings, next);
    return mock.settings;
  },

  async getDashboard(): Promise<DashboardData> {
    return mock.dashboard;
  },

  async listCategories() {
    return mock.categories;
  },

  async listProducts(): Promise<Product[]> {
    return mock.products;
  },

  async listFeatured(): Promise<Product[]> {
    return mock.products.filter((product) => product.isFeatured && product.isActive);
  },

  async listSuppliers(): Promise<Supplier[]> {
    return mock.suppliers;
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
