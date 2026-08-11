/**
 * AI Investigation Note Service Client
 * Connects frontend securely to backend endpoint (/api/ai/investigation-note)
 * Uses Anthropic Claude on the backend server.
 */

/**
 * Generate grounded AI Investigation Note for a transaction
 * @param {string} txnId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string, isRealAi: boolean, modelUsed: string }>}
 */
export async function generateInvestigationNote(txnId) {
  const response = await fetch('/api/ai/investigation-note', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ txnId }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { message: `HTTP error ${response.status}` };
    }

    if (errorData.error === 'MISSING_API_KEY') {
      throw new Error('Anthropic integration code is ready, but ANTHROPIC_API_KEY is not configured.');
    }

    throw new Error(errorData.message || errorData.details || `Server returned error ${response.status}`);
  }

  const data = await response.json();
  return data;
}
