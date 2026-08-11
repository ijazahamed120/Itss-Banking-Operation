import { mockAiNotes } from '../mock/aiNotesData.js';

/**
 * AI Assistant Service Abstraction Layer (Mock/Frontend Only for Stage 1)
 */
export const aiApi = {
  /**
   * Generates AI explanation note for a suspicious transfer
   * @param {string} transactionId
   * @returns {Promise<{note: string, generatedAt: string}>}
   */
  async generateTransferExplanation(transactionId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          note: mockAiNotes.suspiciousTransfer,
          generatedAt: new Date().toISOString(),
          model: 'Claude 3.5 Sonnet (Simulated)',
        });
      }, 500);
    });
  },

  /**
   * Generates KYC summary note
   * @param {string} customerId
   * @returns {Promise<{note: string, generatedAt: string}>}
   */
  async generateKycSummary(customerId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          note: mockAiNotes.kycSummary,
          generatedAt: new Date().toISOString(),
          model: 'Claude 3.5 Sonnet (Simulated)',
        });
      }, 500);
    });
  },

  /**
   * Generates Loan decision note draft
   * @param {string} loanId
   * @returns {Promise<{note: string, generatedAt: string}>}
   */
  async generateLoanAssessment(loanId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          note: mockAiNotes.loanAssessment,
          generatedAt: new Date().toISOString(),
          model: 'Claude 3.5 Sonnet (Simulated)',
        });
      }, 500);
    });
  },

  /**
   * Generates First-Time Payee risk note
   * @param {string} payeeId
   * @returns {Promise<{note: string, generatedAt: string}>}
   */
  async generatePayeeRiskNote(payeeId) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          note: mockAiNotes.payeeRiskNote,
          generatedAt: new Date().toISOString(),
          model: 'Claude 3.5 Sonnet (Simulated)',
        });
      }, 500);
    });
  },
};
