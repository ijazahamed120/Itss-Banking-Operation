import { TRANSACTIONS_DATA, CUSTOMERS_DATA, ACCOUNTS_DATA } from './datasetStore.js';

/**
 * Data Service Layer for ITSS Company Datasets
 */

/**
 * Get all transactions
 * @returns {Array<object>}
 */
export function getAllTransactions() {
  return TRANSACTIONS_DATA;
}

/**
 * Get all customers
 * @returns {Array<object>}
 */
export function getAllCustomers() {
  return CUSTOMERS_DATA;
}

/**
 * Get all accounts
 * @returns {Array<object>}
 */
export function getAllAccounts() {
  return ACCOUNTS_DATA;
}

/**
 * Find transaction by ID
 * @param {string} txnId
 * @returns {object|null}
 */
export function getTransactionById(txnId) {
  if (!txnId) return null;
  const targetId = String(txnId).trim().toUpperCase();
  return TRANSACTIONS_DATA.find((t) => String(t.txn_id).toUpperCase() === targetId) || null;
}

/**
 * Find customer by ID
 * @param {string} customerId
 * @returns {object|null}
 */
export function getCustomerById(customerId) {
  if (!customerId) return null;
  const targetId = String(customerId).trim();
  return CUSTOMERS_DATA.find((c) => String(c.customer_id) === targetId) || null;
}

/**
 * Find account by ID
 * @param {string} accountId
 * @returns {object|null}
 */
export function getAccountById(accountId) {
  if (!accountId) return null;
  const targetId = String(accountId).trim();
  return ACCOUNTS_DATA.find((a) => String(a.account_id) === targetId) || null;
}

/**
 * Get all accounts belonging to a customer
 * @param {string} customerId
 * @returns {Array<object>}
 */
export function getCustomerAccounts(customerId) {
  if (!customerId) return [];
  const targetId = String(customerId).trim();
  return ACCOUNTS_DATA.filter((a) => String(a.customer_id) === targetId);
}

/**
 * Get all transactions for a specific customer
 * @param {string} customerId
 * @returns {Array<object>}
 */
export function getCustomerTransactions(customerId) {
  if (!customerId) return [];
  const targetId = String(customerId).trim();
  return TRANSACTIONS_DATA.filter((t) => String(t.customer_id) === targetId);
}

/**
 * Get all transactions for a specific account
 * @param {string} accountId
 * @returns {Array<object>}
 */
export function getAccountTransactions(accountId) {
  if (!accountId) return [];
  const targetId = String(accountId).trim();
  return TRANSACTIONS_DATA.filter((t) => String(t.account_id) === targetId);
}

/**
 * Filter transactions based on operational parameters
 * @param {object} params
 * @param {string} [params.status] - 'ALL' | 'SUSPICIOUS_ONLY' | 'NORMAL_ONLY'
 * @param {string} [params.type] - 'ALL' | 'DEBIT' | 'CREDIT'
 * @param {string} [params.channel] - 'ALL' | 'IB' | 'UPI' | 'NEFT' | 'ACH' | 'SWIFT' | 'ATM' | 'RTGS'
 * @param {string} [params.searchQuery] - Search text (matches txn_id, customer_id, customer name, counterparty, narrative)
 * @returns {Array<object>}
 */
export function filterTransactions({
  status = 'ALL',
  type = 'ALL',
  channel = 'ALL',
  searchQuery = '',
} = {}) {
  let result = TRANSACTIONS_DATA;

  // Filter by Suspicious Status
  if (status === 'SUSPICIOUS_ONLY') {
    result = result.filter((t) => t.is_suspicious === 'Y');
  } else if (status === 'NORMAL_ONLY') {
    result = result.filter((t) => t.is_suspicious === 'N');
  }

  // Filter by Type
  if (type && type !== 'ALL') {
    result = result.filter((t) => t.txn_type === type);
  }

  // Filter by Channel
  if (channel && channel !== 'ALL') {
    result = result.filter((t) => t.channel === channel);
  }

  // Filter by Search Query
  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    result = result.filter((t) => {
      const customer = getCustomerById(t.customer_id);
      const custName = customer ? customer.name_1.toLowerCase() : '';
      return (
        String(t.txn_id).toLowerCase().includes(q) ||
        String(t.customer_id).toLowerCase().includes(q) ||
        String(t.account_id).toLowerCase().includes(q) ||
        String(t.counterparty || '').toLowerCase().includes(q) ||
        String(t.narrative || '').toLowerCase().includes(q) ||
        custName.includes(q)
      );
    });
  }

  return result;
}

/**
 * Filter customers based on KYC status, employment type, or search query
 * @param {object} params
 * @param {string} [params.kycStatus] - 'ALL' | 'COMPLETE' | 'EXPIRED' | 'PENDING'
 * @param {string} [params.employmentType] - 'ALL' | 'SALARIED' | 'BUSINESS' | 'SELF_EMP'
 * @param {string} [params.searchQuery] - Search text (matches customer_id, name_1, mnemonic, town_country)
 * @returns {Array<object>}
 */
export function filterCustomers({
  kycStatus = 'ALL',
  employmentType = 'ALL',
  searchQuery = '',
} = {}) {
  let result = CUSTOMERS_DATA;

  if (kycStatus && kycStatus !== 'ALL') {
    result = result.filter((c) => c.kyc_status === kycStatus);
  }

  if (employmentType && employmentType !== 'ALL') {
    result = result.filter((c) => c.employment_type === employmentType);
  }

  if (searchQuery && searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase();
    result = result.filter((c) => {
      return (
        String(c.customer_id).toLowerCase().includes(q) ||
        String(c.name_1 || '').toLowerCase().includes(q) ||
        String(c.mnemonic || '').toLowerCase().includes(q) ||
        String(c.town_country || '').toLowerCase().includes(q)
      );
    });
  }

  return result;
}
