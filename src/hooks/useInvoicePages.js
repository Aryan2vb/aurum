import { useCallback, useEffect, useRef, useState } from 'react';
import { getInvoices } from '../services/invoicesService';

const empty = { invoices: [], pagination: null, loading: false, loadingMore: false, error: false };

export default function useInvoicePages(query, enabled = true) {
  const [state, setState] = useState(empty);
  const active = useRef(null);

  const fetchPage = useCallback(async (page) => {
    if (!enabled || (page > 1 && active.current)) return;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    setState(prev => page === 1
      ? { ...empty, loading: true }
      : { ...prev, loadingMore: true, error: false });
    try {
      const { data, meta } = await getInvoices({
        ...query, page, limit: 100, sortBy: 'invoiceDate', sortOrder: 'desc',
      }, signal);
      if (signal.aborted) return;
      setState(prev => ({
        ...empty,
        invoices: page === 1 ? data : [...prev.invoices, ...data],
        pagination: meta,
      }));
    } catch (error) {
      if (signal.aborted) return;
      setState(prev => ({ ...prev, loading: false, loadingMore: false, error: true }));
    } finally {
      if (active.current === controller) active.current = null;
    }
  }, [query, enabled]);

  const refresh = useCallback(() => fetchPage(1), [fetchPage]);
  useEffect(() => {
    refresh();
    return () => {
      active.current?.abort();
      active.current = null;
    };
  }, [refresh]);

  const page = state.pagination?.page ?? 0;
  const hasMore = page < (state.pagination?.totalPages ?? 0);
  const loadMore = useCallback(() => {
    if (hasMore) return fetchPage(page + 1);
  }, [fetchPage, hasMore, page]);
  return { ...state, refresh, page, hasMore, loadMore };
}
