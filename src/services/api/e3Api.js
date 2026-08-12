/**
 * E3 Loan Assessments — Loan Decision API Client
 */

export const e3Api = {
  /**
   * Create or update a loan decision
   * @param {object} params - { applicationId, decision }
   * @returns {Promise<object>} loan decision record
   */
  async updateDecision(params) {
    const response = await fetch('/api/e3/decisions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error('Failed to save loan decision');
    }

    const data = await response.json();
    return data.decision;
  },

  /**
   * Fetch all loan decisions (as a map of applicationId → decision)
   * @returns {Promise<Record<string, string>>} decisions map
   */
  async getDecisions() {
    const response = await fetch('/api/e3/decisions', {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch loan decisions');
    }

    const data = await response.json();
    return data.decisions || {};
  },
};
