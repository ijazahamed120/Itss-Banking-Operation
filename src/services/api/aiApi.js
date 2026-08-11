/**
 * AI Investigation, KYC Summary & Loan Decision Note Service Client
 * Connects frontend securely to backend endpoints:
 * - /api/ai/investigation-note (E1)
 * - /api/ai/kyc-summary (E2)
 * - /api/ai/loan-decision-note (E3)
 * Uses Google Gemini / Anthropic Claude on the backend server.
 */

const E1_ENDPOINT = '/api/ai/investigation-note';
const E1_FALLBACK_URL = 'http://localhost:3001/api/ai/investigation-note';

const E2_ENDPOINT = '/api/ai/kyc-summary';
const E2_FALLBACK_URL = 'http://localhost:3001/api/ai/kyc-summary';

const E3_ENDPOINT = '/api/ai/loan-decision-note';
const E3_FALLBACK_URL = 'http://localhost:3001/api/ai/loan-decision-note';

/**
 * Generate grounded AI Investigation Note for a transaction (E1)
 * @param {string} txnId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string, isRealAi: boolean, modelUsed: string }>}
 */
export async function generateInvestigationNote(txnId) {
  let response;

  try {
    response = await fetch(E1_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ txnId }),
    });

    if (response.status === 404) {
      response = await fetch(E1_FALLBACK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ txnId }),
      });
    }
  } catch (err) {
    response = await fetch(E1_FALLBACK_URL, {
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

/**
 * Generate grounded AI KYC Profile Summary for a customer (E2)
 * @param {string} customerId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string, isRealAi: boolean, modelUsed: string }>}
 */
export async function generateKycSummary(customerId) {
  let response;

  try {
    response = await fetch(E2_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ customerId }),
    });

    if (response.status === 404) {
      response = await fetch(E2_FALLBACK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ customerId }),
      });
    }
  } catch (err) {
    response = await fetch(E2_FALLBACK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ customerId }),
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

/**
 * Generate grounded AI Loan Decision Note for a loan application (E3)
 * @param {string} applicationId
 * @returns {Promise<{ content: string, generatedAt: string, disclaimer: string, sourceDataVersion: string, isRealAi: boolean, modelUsed: string }>}
 */
export async function generateLoanDecisionNote(applicationId) {
  let response;

  try {
    response = await fetch(E3_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ applicationId }),
    });

    if (response.status === 404) {
      response = await fetch(E3_FALLBACK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId }),
      });
    }
  } catch (err) {
    response = await fetch(E3_FALLBACK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ applicationId }),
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
