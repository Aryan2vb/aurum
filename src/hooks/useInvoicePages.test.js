import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { getInvoices } from '../services/invoicesService';
import useInvoicePages from './useInvoicePages';

jest.mock('../services/invoicesService', () => ({ getInvoices: jest.fn() }));

it('cancels an append on filter change and allows the new results to paginate', async () => {
  const root = createRoot(document.createElement('div'));
  const previous = global.IS_REACT_ACT_ENVIRONMENT;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  let current;
  function Probe({ query }) {
    current = useInvoicePages(query);
    return null;
  }
  const response = (id, page) => ({ data: [{ id }], meta: { page, totalPages: 2 } });
  let finishOld;
  getInvoices.mockResolvedValueOnce(response('old', 1))
    .mockImplementationOnce(() => new Promise(resolve => { finishOld = resolve; }))
    .mockResolvedValueOnce(response('new', 1))
    .mockResolvedValueOnce(response('last', 2));
  try {
    await act(async () => { root.render(<Probe query={{ search: 'old' }} />); });
    act(() => { current.loadMore(); });
    expect(current.loadingMore).toBe(true);
    await act(async () => { root.render(<Probe query={{ search: 'new' }} />); });
    expect(getInvoices.mock.calls[1][1].aborted).toBe(true);
    expect(current.loadingMore).toBe(false);
    await act(async () => { finishOld(response('stale', 2)); });
    await act(async () => { await current.loadMore(); });
    expect(current.invoices.map(row => row.id)).toEqual(['new', 'last']);
    expect(current.hasMore).toBe(false);
  } finally {
    act(() => root.unmount());
    global.IS_REACT_ACT_ENVIRONMENT = previous;
  }
});
