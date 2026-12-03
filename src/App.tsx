import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminLayout } from './admin/AdminLayout';
import { AuditPage } from './admin/AuditPage';
import { CategoriesPage } from './admin/CategoriesPage';
import { DashboardPage } from './admin/DashboardPage';
import { InvoicePrintPage } from './admin/InvoicePrintPage';
import { NewInvoicePage } from './admin/NewInvoicePage';
import { ProductsPage } from './admin/ProductsPage';
import { ReportsPage } from './admin/ReportsPage';
import { ReturnsPage } from './admin/ReturnsPage';
import { SalesPage } from './admin/SalesPage';
import { SettingsPage } from './admin/SettingsPage';
import { StockPage } from './admin/StockPage';
import { SuppliersPage } from './admin/SuppliersPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AppProvider, useApp } from './state/AppContext';

function Protected({ children }: { children: ReactNode }) {
  const { session } = useApp();
  return session ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin"
            element={<Protected><AdminLayout /></Protected>}
          >
            <Route index element={<DashboardPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="stock" element={<StockPage />} />
            <Route path="sales" element={<SalesPage />} />
            <Route path="sales/new" element={<NewInvoicePage />} />
            <Route path="invoices/:id/print" element={<InvoicePrintPage />} />
            <Route path="returns" element={<ReturnsPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="audit" element={<AuditPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
