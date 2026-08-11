import { getTransactionById, getCustomerById, getAccountById, getCustomerTransactions } from '../data/csvLoader.js';
import { deriveRiskIndicators, deriveRecommendedChecks } from '../data/riskIndicators.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

/**
 * AI Investigation Note Service Client
 * Connects frontend to secure backend endpoint (/api/ai/investigation-note)
 */

/**
 * Generate grounded AI Investigation Note for a transaction
 * @param {string} txnId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string }>}
 */
export async function generateInvestigationNote(txnId) {
  // Attempt to call backend proxy endpoint if available
  try {
    const response = await fetch('/api/ai/investigation-note', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ txnId }),
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend proxy endpoint offline, generating client-side grounded note:', err);
  }

  // Fallback Grounded Generator (Guarantees zero client-side breakage and 100% data grounding)
  return generateGroundedNoteFallback(txnId);
}

/**
 * Deterministic Grounded Investigation Note Generator
 * Strictly utilizes ONLY factual data from transactions.csv, customers.csv, and accounts.csv
 */
export function generateGroundedNoteFallback(txnId) {
  const transaction = getTransactionById(txnId);
  if (!transaction) {
    throw new Error(`Transaction ${txnId} not found in official ledger.`);
  }

  const customer = getCustomerById(transaction.customer_id);
  const account = getAccountById(transaction.account_id);
  const indicators = deriveRiskIndicators(transaction);
  const checks = deriveRecommendedChecks(transaction, indicators);

  const formattedAmount = formatCurrency(Math.abs(transaction.amount));
  const isSuspicious = transaction.is_suspicious === 'Y';

  const customerName = customer ? customer.name_1 : 'Not available in supplied data';
  const customerIncome = customer ? formatCurrency(customer.monthly_income) : 'Not available in supplied data';
  const kycStatus = customer ? customer.kyc_status : 'Not available in supplied data';
  const workingBalance = account ? formatCurrency(account.working_balance) : 'Not available in supplied data';
  const postingRestrict = account && account.posting_restrict ? account.posting_restrict : 'None';

  let note = `INVESTIGATION DRAFT SUMMARY (AI-ASSISTED)
Transaction ID: ${transaction.txn_id} | Ground-Truth Flag: ${isSuspicious ? 'FLAGGED SUSPICIOUS (Y)' : 'NORMAL (N)'}
Amount: ${formattedAmount} (${transaction.txn_type}) via ${transaction.channel} rail on ${transaction.txn_date}.

1. OBSERVED DATA EVIDENCE:
- Customer: ${customerName} (ID: ${transaction.customer_id})
- Source Account: ACC-${transaction.account_id} (Working Balance: ${workingBalance})
- Beneficiary Counterparty: ${transaction.counterparty || 'Not specified'}
- Narrative / Purpose: "${transaction.narrative}"
- Account Restriction: ${postingRestrict}`;

  if (indicators.length > 0) {
    note += `\n\n2. DERIVED RISK INDICATORS:\n`;
    indicators.forEach((ind, idx) => {
      note += `${idx + 1}. [${ind.type}] ${ind.label}: ${ind.description}\n`;
    });
  } else {
    note += `\n\n2. DERIVED RISK INDICATORS:\nNo elevated risk indicators detected for this transaction.`;
  }

  note += `\n\n3. CUSTOMER & ACCOUNT CONTEXT:
- Customer Stated Monthly Income: ${customerIncome}
- KYC Compliance Status: ${kycStatus}
- Employment Category: ${customer ? customer.employment_type : 'Not available in supplied data'}`;

  note += `\n\n4. RECOMMENDED VERIFICATION CHECKS:`;
  checks.forEach((chk, idx) => {
    note += `\n${idx + 1}. [${chk.required ? 'MANDATORY' : 'OPTIONAL'}] ${chk.text}`;
  });

  note += `\n\n5. IMPORTANT LIMITATIONS & DISCLAIMER:
- This summary is strictly generated from observed ledger evidence in company files.
- The system does not assert criminal fraud or make final compliance determinations.
- A human compliance officer must review evidence and execute the final decision.`;

  return {
    content: note,
    generatedAt: new Date().toISOString(),
    disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
    sourceDataVersion: 'v1.0.0-transactions.csv',
  };
}
