import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardTemplate from '../../components/templates/DashboardTemplate/DashboardTemplate';
import InvoiceTable from '../../components/organisms/InvoiceTable/InvoiceTable';
import InvoiceDetailModal from '../../components/molecules/InvoiceDetailModal/InvoiceDetailModal';
import RecordPaymentModal from '../../components/molecules/RecordPaymentModal/RecordPaymentModal';
import useInvoicePages from '../../hooks/useInvoicePages';
import './InvoicesPage.css';

const INVOICE_BATCH_SIZE = 100;

const mapInvoiceForTable = (invoice) => ({
  ...invoice,
  financialDetails: {
    totalAmount: invoice.totalAmount,
    paidAmount: invoice.paidAmount,
    balance: invoice.remainingBalance,
  },
});

const InvoicesPage = () => {
  const navigate = useNavigate();
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedPaymentInvoice, setSelectedPaymentInvoice] = useState(null);
  const [showItems, setShowItems] = useState(false);
  
  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filters, setFilters] = useState({
    status: null,
    dateFrom: null,
    dateTo: null,
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const query = useMemo(() => ({
    ...filters, search: debouncedSearch, includeItems: true,
  }), [filters, debouncedSearch]);
  const {
    invoices, loading, loadingMore, pagination, page, refresh, error,
    hasMore: hasMoreInvoices, loadMore: handleLoadMore,
  } = useInvoicePages(query);
  const rows = useMemo(() => invoices.map(mapInvoiceForTable), [invoices]);

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
  };

  const handleViewInvoice = (invoiceId) => {
    setSelectedInvoiceId(invoiceId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedInvoiceId(null);
  };

  const handleRecordPayment = (invoice) => {
    setSelectedPaymentInvoice(invoice);
    setIsPaymentModalOpen(true);
  };

  const handleClosePaymentModal = () => {
    setIsPaymentModalOpen(false);
    setSelectedPaymentInvoice(null);
  };

  return (
    <DashboardTemplate headerTitle="Invoices" headerTabs={[]}>
      <div className="invoices-page-container">
        {error && <div role="alert">Failed to load invoices. <button onClick={page ? handleLoadMore : refresh}>Retry</button></div>}
        <InvoiceTable
          data={rows}
          isLoading={loading}
          onViewInvoice={handleViewInvoice}
          onRecordPayment={handleRecordPayment}
          pagination={pagination}
          currentPage={page}
          pageSize={INVOICE_BATCH_SIZE}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filters={filters}
          onFiltersChange={handleFiltersChange}
          showItems={showItems}
          onToggleShowItems={() => setShowItems(!showItems)}
          infiniteScroll
          isLoadingMore={loadingMore}
          hasMore={hasMoreInvoices && !error}
          onLoadMore={handleLoadMore}
          navigate={navigate}
        />
      </div>

      <InvoiceDetailModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        invoiceId={selectedInvoiceId}
        onRecordPayment={handleRecordPayment}
      />

      <RecordPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={handleClosePaymentModal}
        invoice={selectedPaymentInvoice}
        onRefresh={refresh}
      />
    </DashboardTemplate>
  );
};

export default InvoicesPage;
