import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AccessPolicyProvider } from './contexts/AccessPolicyContext';
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary';

import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import PublicRoute from './components/PublicRoute/PublicRoute';
// Load shared controls once so lazy routes cannot impose conflicting CSS orders.
import './components/atoms/StatusPill/StatusPill.css';
import './components/atoms/SlideOver/SlideOver.css';
import './components/atoms/ColumnResizer/ColumnResizer.css';
import './components/atoms/ScrollToTopButton/ScrollToTopButton.css';
import './App.css';

const LoginPage = React.lazy(() => import('./pages/LoginPage/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/SignupPage/SignupPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage/DashboardPage'));
const CustomersPage = React.lazy(() => import('./pages/CustomersPage/CustomersPage'));
const CustomerProfilePage = React.lazy(() => import('./pages/CustomerProfilePage/CustomerProfilePage'));
const CreditsListPage = React.lazy(() => import('./pages/CreditsListPage/CreditsListPage'));
const CreditDetailPage = React.lazy(() => import('./pages/CreditDetailPage/CreditDetailPage'));
const CreateCreditPage = React.lazy(() => import('./pages/CreateCreditPage/CreateCreditPage'));
const EditCreditPage = React.lazy(() => import('./pages/EditCreditPage/EditCreditPage'));
const EditPaymentPage = React.lazy(() => import('./pages/EditPaymentPage/EditPaymentPage'));
const RecordPaymentPage = React.lazy(() => import('./pages/RecordPaymentPage/RecordPaymentPage'));
const RemindersPage = React.lazy(() => import('./pages/RemindersPage/RemindersPage'));
const SettingsPage = React.lazy(() => import('./pages/SettingsPage/SettingsPage'));
const InvoicesPage = React.lazy(() => import('./pages/InvoicesPage/InvoicesPage'));
const CreateInvoicePage = React.lazy(() => import('./pages/CreateInvoicePage/CreateInvoicePage'));
const CreateInvoicePageMobile = React.lazy(() => import('./pages/CreateInvoicePage/CreateInvoicePageMobile'));
const ReportsPage = React.lazy(() => import('./pages/ReportsPage/ReportsPage'));
const AdvancePage = React.lazy(() => import('./pages/AdvancePage/AdvancePage'));

function App() {

  return (
    <ThemeProvider>
      <ErrorBoundary>
        <AccessPolicyProvider>
        <Router>
          <div className="App">
            <React.Suspense fallback={<div role="status">Loading…</div>}>
            <Routes>
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicRoute>
                  <SignupPage />
                </PublicRoute>
              }
            />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers"
              element={
                <ProtectedRoute>
                  <CustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/customers/:id"
              element={
                <ProtectedRoute>
                  <CustomerProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits"
              element={
                <ProtectedRoute>
                  <CreditsListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits/new"
              element={
                <ProtectedRoute>
                  <CreateCreditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits/:id"
              element={
                <ProtectedRoute>
                  <CreditDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits/:id/edit"
              element={
                <ProtectedRoute>
                  <EditCreditPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits/:id/payment"
              element={
                <ProtectedRoute>
                  <RecordPaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/credits/:id/payments/:transactionId/edit"
              element={
                <ProtectedRoute>
                  <EditPaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reminders"
              element={
                <ProtectedRoute>
                  <RemindersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            {/* INVOICE ROUTES */}
            <Route
              path="/invoices"
              element={
                <ProtectedRoute>
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices/new"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'STAFF']}>
                  <CreateInvoicePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices/edit/:id"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'STAFF']}>
                  <CreateInvoicePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices/new/mobile"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'STAFF']}>
                  <CreateInvoicePageMobile />
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'STAFF', 'VIEWER']}>
                  <ReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/advance"
              element={
                <ProtectedRoute allowedRoles={['OWNER', 'ADMIN', 'STAFF']}>
                  <AdvancePage />
                </ProtectedRoute>
              }
            />
            <Route path="/" element={<Navigate to="/invoices" replace />} />
            </Routes>
            </React.Suspense>
          </div>
        </Router>
        </AccessPolicyProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
