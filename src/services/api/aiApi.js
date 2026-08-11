/**
 * AI Investigation Note Service Client
 * Connects frontend securely to backend endpoint (/api/ai/investigation-note)
 * Uses Google Gemini / Anthropic Claude on the backend server.
 */

const API_ENDPOINT = '/api/ai/investigation-note';
const BACKEND_FALLBACK_URL = 'http://localhost:3001/api/ai/investigation-note';

/**
 * Generate grounded AI Investigation Note for a transaction
 * @param {string} txnId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string, isRealAi: boolean, modelUsed: string }>}
 */
export async function generateInvestigationNote(txnId) {
  let response;

  try {
    response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ txnId }),
    });

    // If Vite server returned 404 (e.g. proxy bypass), fallback to direct backend URL
    if (response.status === 404) {
      response = await fetch(BACKEND_FALLBACK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txnId }),
      });
    }
  } catch (err) {
    // If relative fetch failed, try direct backend URL
    response = await fetch(BACKEND_FALLBACK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ txnId }),
    });
  }

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (e) {
      errorData = { message: `HTTP error ${response.status}` };
    }

    if (errorData.error === 'MISSING_API_KEY') {
      throw new Error(errorData.message || 'AI integration code is ready, but no LLM API key is configured.');
    }

    if (response.status === 429 || errorData.statusCode === 429) {
      throw new Error('AI generation is temporarily unavailable because the Gemini API rate limit or quota has been reached. Please try again later.');
    }

    if (errorData.error === 'GEMINI_API_ERROR' || errorData.error === 'ANTHROPIC_API_ERROR') {
      throw new Error(errorData.message || errorData.details || `API error ${response.status}`);
    }

    throw new Error(errorData.message || errorData.details || `Server returned error ${response.status}`);
  }

  const data = await response.json();
  return data;
}
