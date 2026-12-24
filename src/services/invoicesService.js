import { buildApiUrl } from '../config/api';
import { parseResponse } from './authService';
import { writeFirmIdentitySettingsCache } from '../utils/firmIdentity';

// ============================================
// INVOICE OPERATIONS
// ============================================

export const getInvoices = async (params = {}, signal) => {
  const token = localStorage.getItem('authToken');
  const queryParams = new URLSearchParams();
  
  // Clean up params and add to query string
  Object.keys(params).forEach(key => {
    if (params[key] !== undefined && params[key] !== null) {
      queryParams.append(key, params[key]);
    }
  });

  const response = await fetch(buildApiUrl(`/invoices?${queryParams.toString()}`), {
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const getNextSequence = async (date) => {
  const token = localStorage.getItem('authToken');
  const url = date 
    ? buildApiUrl(`/invoices/next-sequence?date=${date}`)
    : buildApiUrl('/invoices/next-sequence');
    
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const getMissingSequences = async (date) => {
  const token = localStorage.getItem('authToken');
  const url = date
    ? buildApiUrl(`/invoices/missing-sequences?date=${date}`)
    : buildApiUrl('/invoices/missing-sequences');

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const getSequenceAvailability = async (sequence, date, excludeInvoiceId) => {
  const token = localStorage.getItem('authToken');
  const queryParams = new URLSearchParams({ sequence: String(sequence) });
  if (date) queryParams.append('date', date);
  if (excludeInvoiceId) queryParams.append('excludeInvoiceId', excludeInvoiceId);

  const response = await fetch(buildApiUrl(`/invoices/sequence-availability?${queryParams.toString()}`), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const getInvoiceById = async (invoiceId) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}`), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const createInvoice = async (invoiceData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl('/invoices'), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(invoiceData),
  });
  return parseResponse(response);
};

export const createDraft = async (invoiceData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl('/invoices/draft'), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(invoiceData),
  });
  return parseResponse(response);
};

export const finalizeInvoice = async (invoiceId, data = {}) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/finalize`), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  return parseResponse(response);
};

export const recordPayment = async (invoiceId, paymentData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/payment`), {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(paymentData),
  });
  return parseResponse(response);
};

export const sendInvoice = async (invoiceId, sendData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/send`), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(sendData),
  });
  return parseResponse(response);
};

export const getNegotiationPreview = async (invoiceId, targetAmount, mode = 'MAKING_CHARGES', metalType = null) => {
  const token = localStorage.getItem('authToken');
  const queryParams = new URLSearchParams({ targetAmount, mode });
  if (metalType) queryParams.append('metalType', metalType);
  
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/negotiate/preview?${queryParams.toString()}`), {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseResponse(response);
};

export const commitNegotiation = async (invoiceId, targetAmount, negotiationNote, mode = 'MAKING_CHARGES', metalType = null) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/negotiate/commit`), {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ 
      targetAmount, 
      mode, 
      metalType,
      ...(negotiationNote && { negotiationNote }) 
    }),
  });
  return parseResponse(response);
};

export const updateInvoice = async (invoiceId, updateData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}`), {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData),
  });
  return parseResponse(response);
};

export const cancelInvoice = async (invoiceId) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}`), {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

// ============================================
// SETTINGS
// ============================================

export const getInvoiceSettings = async () => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl('/invoices/settings'), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const upsertInvoiceSettings = async (settingsData) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl('/invoices/settings'), {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(settingsData),
  });
  const payload = await parseResponse(response);
  writeFirmIdentitySettingsCache(settingsData, { notify: true });
  return payload;
};

export const getInvoiceSettingsPreviewUrl = () => {
  return buildApiUrl('/invoices/settings/preview');
};

// ============================================
// FILE RETRIEVAL URLs
// ============================================

export const getInvoiceHtmlUrl = (invoiceId, signature) => {
  return buildApiUrl(`/invoices/${invoiceId}/html${signature ? `?signature=${signature}` : ''}`);
};

export const getInvoicePdfUrl = (invoiceId, signature) => {
  return buildApiUrl(`/invoices/${invoiceId}/pdf${signature ? `?signature=${signature}` : ''}`);
};

export const getInvoiceViewToken = async (invoiceId) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl(`/invoices/${invoiceId}/sign`), {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return parseResponse(response);
};

export const getInvoiceBillBookHtml = async (request) => {
  const token = localStorage.getItem('authToken');
  const response = await fetch(buildApiUrl('/invoices/bill-book'), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    let message = `Failed to prepare Bill Book (${response.status})`;
    try {
      const payload = await response.json();
      message = payload?.message || payload?.error || message;
    } catch (error) {
      // Keep the status-based fallback when the server does not return JSON.
    }
    throw new Error(message);
  }

  return response.text();
};
