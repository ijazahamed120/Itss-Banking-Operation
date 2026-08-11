import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = process.env.PORT || 3001;

// Simple .env parser for backend environment variables
function loadEnvFile() {
  const envPath = path.join(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach((line) => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const key = trimmed.substring(0, eqIdx).trim();
          const val = trimmed.substring(eqIdx + 1).trim().replace(/^["']/, '').replace(/["']$/, '');
          if (!process.env[key]) {
            process.env[key] = val;
          }
        }
      }
    });
  }
}

loadEnvFile();

// Load CSV datasets synchronously on server start
const dataDir = path.join(process.cwd(), 'data');

function parseCSVFile(filename) {
  const filepath = path.join(dataDir, filename);
  if (!fs.existsSync(filepath)) return [];
  const content = fs.readFileSync(filepath, 'utf-8');
  const lines = content.split('\n').filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"/, '').replace(/"$/, ''));
  return lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/^"/, '').replace(/"$/, ''));
    const obj = {};
    headers.forEach((h, i) => {
      obj[h] = vals[i] || '';
    });
    return obj;
  });
}

const transactions = parseCSVFile('transactions.csv');
const customers = parseCSVFile('customers.csv');
const accounts = parseCSVFile('accounts.csv');
const loanApplications = parseCSVFile('loan_applications.csv');

console.log(`[Backend API] Loaded ${transactions.length} transactions, ${customers.length} customers, ${accounts.length} accounts, ${loanApplications.length} loan applications.`);
console.log(`[Backend API] GEMINI_API_KEY status: ${process.env.GEMINI_API_KEY ? 'CONFIGURED' : 'NOT CONFIGURED'}`);
console.log(`[Backend API] ANTHROPIC_API_KEY status: ${process.env.ANTHROPIC_API_KEY ? 'CONFIGURED' : 'NOT CONFIGURED'}`);

const server = http.createServer(async (req, res) => {
  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/ai/investigation-note') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const { txnId } = payload;

        if (!txnId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'txnId parameter is required' }));
          return;
        }

        const geminiApiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : '';
        const anthropicApiKey = process.env.ANTHROPIC_API_KEY ? process.env.ANTHROPIC_API_KEY.trim() : '';

        // STRICT SECURITY & CHECK FOR API KEYS
        if (!geminiApiKey && !anthropicApiKey) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or ANTHROPIC_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or ANTHROPIC_API_KEY in backend environment or .env file.',
              isRealAi: false,
            })
          );
          return;
        }

        // Retrieve exact factual records
        const txn = transactions.find((t) => t.txn_id === txnId);
        if (!txn) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Transaction ${txnId} not found` }));
          return;
        }

        const cust = customers.find((c) => c.customer_id === txn.customer_id);
        const acc = accounts.find((a) => a.account_id === txn.account_id);

        const isSuspicious = txn.is_suspicious === 'Y';
        const amountVal = Math.abs(parseFloat(txn.amount) || 0);

        const formattedAmount = `₹${amountVal.toLocaleString('en-IN')}`;
        const incomeStr = cust ? `₹${parseFloat(cust.monthly_income || 0).toLocaleString('en-IN')}` : 'Not available in supplied data';
        const balanceStr = acc ? `₹${parseFloat(acc.working_balance || 0).toLocaleString('en-IN')}` : 'Not available in supplied data';

        // Derive Indicators
        const derivedIndicators = [];
        if (isSuspicious) {
          derivedIndicators.push({ label: 'Ground-Truth Flagged Suspicious', detail: 'is_suspicious = Y in core ledger' });
        }
        if (cust && cust.monthly_income > 0) {
          const ratio = (amountVal / parseFloat(cust.monthly_income)).toFixed(1);
          if (ratio >= 2.0) {
            derivedIndicators.push({ label: 'Transfer vs Income Ratio', detail: `Transfer value is ${ratio}x greater than declared monthly income` });
          }
        }
        if (acc && acc.working_balance > 0) {
          const balPct = ((amountVal / parseFloat(acc.working_balance)) * 100).toFixed(1);
          if (balPct >= 70.0) {
            derivedIndicators.push({ label: 'Account Liquidity Drain', detail: `Transfer consumes ${balPct}% of working balance` });
          }
        }
        const cp = String(txn.counterparty || '').toUpperCase();
        if (cp.includes('OFFSHORE') || cp.includes('CRYPTO') || cp.includes('VENDOR.Z')) {
          derivedIndicators.push({ label: 'High-Risk Counterparty Keyword', detail: `Beneficiary '${txn.counterparty}' matches high-risk pattern` });
        }
        if (acc && acc.posting_restrict === 'KYC') {
          derivedIndicators.push({ label: 'Account Posting Restriction', detail: 'Posting restrict flag set to KYC on account' });
        }

        // Construct Factual Evidence Context
        const factualContext = `FACTUAL EVIDENCE CONTEXT:
Transaction ID: ${txn.txn_id}
Transaction Date: ${txn.txn_date}
Value Date: ${txn.value_date}
Amount: ${formattedAmount} (INR)
Transaction Type: ${txn.txn_type}
Channel Rail: ${txn.channel}
Beneficiary Counterparty: ${txn.counterparty || 'Not specified'}
Narrative / Purpose: "${txn.narrative}"
Ground-Truth Flag (is_suspicious): ${isSuspicious ? 'Y (FLAGGED SUSPICIOUS)' : 'N (NORMAL)'}

CUSTOMER PROFILE:
Customer ID: ${txn.customer_id}
Name: ${cust ? cust.name_1 : 'Not available in supplied data'}
Mnemonic: ${cust ? cust.mnemonic : 'Not available in supplied data'}
Town/Country: ${cust ? cust.town_country : 'Not available in supplied data'}
Date of Birth: ${cust ? cust.date_of_birth : 'Not available in supplied data'}
Employment Type: ${cust ? cust.employment_type : 'Not available in supplied data'}
Monthly Income: ${incomeStr}
KYC Status: ${cust ? cust.kyc_status : 'Not available in supplied data'}

ACCOUNT CONTEXT:
Account ID: ${txn.account_id}
Account Title: ${acc ? acc.account_title : 'Not available in supplied data'}
Working Balance: ${balanceStr}
Posting Restriction: ${acc && acc.posting_restrict ? acc.posting_restrict : 'None'}
Opening Date: ${acc ? acc.opening_date : 'Not available in supplied data'}

DERIVED RISK INDICATORS:
${derivedIndicators.length > 0 ? derivedIndicators.map((i, idx) => `${idx + 1}. [Derived Indicator] ${i.label}: ${i.detail}`).join('\n') : 'No elevated risk indicators derived.'}`;

        const sectionTwoTitle = isSuspicious ? 'Why This Transaction Was Flagged' : 'Transaction Assessment';

        const systemPrompt = `You are an investigation-note drafting assistant for an internal banking operations and compliance system.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the factual evidence provided in the user context data.
2. Do NOT invent risk factors, facts, customer behavior, regulatory conclusions, or fraud claims.
3. If required information is unavailable in the supplied data, explicitly state: 'Not available in supplied data.'
4. Ground-Truth Status Guidance:
   ${isSuspicious 
     ? '- This transaction is FLAGGED SUSPICIOUS (is_suspicious = Y). Explain the observed evidence and derived indicators supporting this classification.'
     : '- This transaction is NORMAL (is_suspicious = N). Clearly state that the supplied data classifies this transaction as NORMAL. Do NOT use the heading "Why This Transaction Was Flagged". Never imply that a NORMAL transaction is suspicious merely because its amount, beneficiary name, narrative, or channel pattern appears unusual.'}
5. Clearly distinguish raw observed CSV data (e.g., amount, counterparty, narrative, KYC status) from derived indicators (e.g., transfer-to-income ratio, working balance drain ratio).
6. Format ALL monetary amounts strictly in Indian Rupees (₹). Never use '$' or USD formatting.
7. Do NOT calculate or infer customer age from Date of Birth. Use the supplied Date of Birth field as-is (e.g., '1982-10-20'). Do not introduce unnecessary derived personal attributes.
8. Do not make the final compliance decision or claim the transaction is fraudulent. The final decision belongs to the human compliance officer.

Generate a structured investigation note with these exact numbered sections:
1. Investigation Summary
2. ${sectionTwoTitle}
3. Supporting Evidence
4. Customer / Account Context
5. Recommended Checks
6. Important Limitations`;

        // PRIORITIZE GEMINI IF CONFIGURED
        if (geminiApiKey) {
          const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`;

          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              contents: [
                {
                  parts: [{ text: factualContext }],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1200,
              },
            }),
          });

          if (!geminiRes.ok) {
            const errBody = await geminiRes.text();
            console.error('[Backend API] Gemini API Error:', geminiRes.status, errBody);
            res.writeHead(geminiRes.status, { 'Content-Type': 'application/json' });
            
            const errorMessage = geminiRes.status === 429
              ? 'AI generation is temporarily unavailable because the Gemini API rate limit or quota has been reached. Please try again later.'
              : `Gemini API returned error status ${geminiRes.status}`;

            res.end(
              JSON.stringify({
                error: 'GEMINI_API_ERROR',
                statusCode: geminiRes.status,
                message: errorMessage,
                details: errBody,
              })
            );
            return;
          }

          const geminiData = await geminiRes.json();
          let generatedText = '';
          try {
            generatedText = geminiData.candidates[0].content.parts[0].text;
          } catch (e) {
            generatedText = 'No response content returned by Gemini model.';
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-transactions.csv',
              isRealAi: true,
              modelUsed: geminiModel,
              provider: 'Google Gemini',
            })
          );
          return;
        }

        // FALLBACK TO ANTHROPIC IF GEMINI NOT CONFIGURED
        if (anthropicApiKey) {
          const modelName = process.env.ANTHROPIC_MODEL || 'claude-3-7-sonnet-20250219';

          const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'x-api-key': anthropicApiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              max_tokens: 1200,
              temperature: 0.7,
              system: systemPrompt,
              messages: [
                {
                  role: 'user',
                  content: factualContext,
                },
              ],
            }),
          });

          if (!anthropicRes.ok) {
            const errBody = await anthropicRes.text();
            console.error('[Backend API] Anthropic API Error:', anthropicRes.status, errBody);
            res.writeHead(anthropicRes.status, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                error: 'ANTHROPIC_API_ERROR',
                message: `Anthropic API returned error status ${anthropicRes.status}`,
                details: errBody,
              })
            );
            return;
          }

          const anthropicData = await anthropicRes.json();
          const generatedText =
            anthropicData.content && anthropicData.content[0] && anthropicData.content[0].text
              ? anthropicData.content[0].text
              : 'No response content returned by Claude.';

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-transactions.csv',
              isRealAi: true,
              modelUsed: modelName,
              provider: 'Anthropic Claude',
            })
          );
          return;
        }
      } catch (err) {
        console.error('[Backend API] Server exception:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
    });
  } else if (req.method === 'POST' && req.url === '/api/ai/kyc-summary') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const { customerId } = payload;

        if (!customerId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'customerId parameter is required' }));
          return;
        }

        const geminiApiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : '';
        const anthropicApiKey = process.env.ANTHROPIC_API_KEY ? process.env.ANTHROPIC_API_KEY.trim() : '';

        if (!geminiApiKey && !anthropicApiKey) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or ANTHROPIC_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or ANTHROPIC_API_KEY in backend environment or .env file.',
              isRealAi: false,
            })
          );
          return;
        }

        const cust = customers.find((c) => String(c.customer_id) === String(customerId).trim());
        if (!cust) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Customer ${customerId} not found` }));
          return;
        }

        const custAccounts = accounts.filter((a) => String(a.customer_id) === String(customerId).trim());

        const incomeStr = cust.monthly_income
          ? `₹${parseFloat(cust.monthly_income).toLocaleString('en-IN')}`
          : 'Not available in supplied data';

        const accountsSummary = custAccounts.length > 0
          ? custAccounts.map((a, idx) => `${idx + 1}. Account ID: ${a.account_id} | Title: ${a.account_title} | Product: ${a.product} | Currency: ${a.currency} | Working Balance: ₹${parseFloat(a.working_balance || 0).toLocaleString('en-IN')} | Posting Restriction: ${a.posting_restrict || 'None'} | Opening Date: ${a.opening_date}`).join('\n')
          : 'No associated accounts found in supplied dataset.';

        const factualContext = `FACTUAL CUSTOMER & KYC CONTEXT:
Customer ID: ${cust.customer_id}
Customer Name: ${cust.name_1}
Short Name: ${cust.short_name}
Mnemonic: ${cust.mnemonic}
Street Address: ${cust.street}
Town/Country: ${cust.town_country}
Nationality: ${cust.nationality}
Residence Country: ${cust.residence}
Sector Code: ${cust.sector}
Account Officer ID: ${cust.account_officer}
Date of Birth: ${cust.date_of_birth}
Customer Status Code: ${cust.customer_status}
KYC Verification Status: ${cust.kyc_status}
Employment Type: ${cust.employment_type}
Monthly Income: ${incomeStr}

ASSOCIATED ACCOUNTS (${custAccounts.length} Account(s)):
${accountsSummary}

UNAVAILABLE / ABSENT DATA IN SUPPLIED DATASET:
- Specific identity document numbers (Aadhaar, PAN, Passport, Voter ID): Not available in supplied data.
- Document verification scan copies or verification dates: Not available in supplied data.
- Politically Exposed Person (PEP) or Sanctions screening results: Not available in supplied data.
- Credit risk score or internal rating numbers: Not available in supplied data.`;

        const systemPrompt = `You are a KYC profile summarization assistant for an internal banking operations and compliance platform.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the factual customer and account evidence provided in the user context data.
2. Do NOT invent facts, documents, or verification results.
3. Do NOT claim that specific identity documents (such as Aadhaar, PAN, Passport, or address proof) were verified unless explicitly stated in the supplied data.
4. If required information is unavailable in the supplied data, explicitly state: 'Not available in supplied data.'
5. Do NOT calculate or infer customer age from Date of Birth. Use the Date of Birth field as-is (e.g. '1983-04-08'). Do not introduce unnecessary derived personal attributes.
6. Clearly distinguish raw observed CSV data (e.g., kyc_status, monthly_income, posting_restrict) from any derived analytical observations.
7. Format ALL monetary amounts strictly in Indian Rupees (₹). Never use '$' or USD formatting.
8. Do not make the final KYC approval or rejection decision. The final decision belongs strictly to the human compliance officer.

Generate a structured KYC summary with these exact numbered sections:
1. KYC Summary
2. Customer Profile
3. KYC Status
4. Account Context
5. Available Information
6. Information Not Available in Supplied Data
7. Recommended Manual Review Checks
8. Important Limitations`;

        // PRIORITIZE GEMINI IF CONFIGURED
        if (geminiApiKey) {
          const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`;

          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              contents: [
                {
                  parts: [{ text: factualContext }],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1200,
              },
            }),
          });

          if (!geminiRes.ok) {
            const errBody = await geminiRes.text();
            console.error('[Backend API] Gemini API Error:', geminiRes.status, errBody);
            res.writeHead(geminiRes.status, { 'Content-Type': 'application/json' });
            
            const errorMessage = geminiRes.status === 429
              ? 'AI generation is temporarily unavailable because the Gemini API rate limit or quota has been reached. Please try again later.'
              : `Gemini API returned error status ${geminiRes.status}`;

            res.end(
              JSON.stringify({
                error: 'GEMINI_API_ERROR',
                statusCode: geminiRes.status,
                message: errorMessage,
                details: errBody,
              })
            );
            return;
          }

          const geminiData = await geminiRes.json();
          let generatedText = '';
          try {
            generatedText = geminiData.candidates[0].content.parts[0].text;
          } catch (e) {
            generatedText = 'No response content returned by Gemini model.';
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-customers.csv',
              isRealAi: true,
              modelUsed: geminiModel,
              provider: 'Google Gemini',
            })
          );
          return;
        }

        // FALLBACK TO ANTHROPIC IF CONFIGURED
        if (anthropicApiKey) {
          const modelName = process.env.ANTHROPIC_MODEL || 'claude-3-7-sonnet-20250219';

          const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'x-api-key': anthropicApiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              max_tokens: 1200,
              temperature: 0.7,
              system: systemPrompt,
              messages: [
                {
                  role: 'user',
                  content: factualContext,
                },
              ],
            }),
          });

          if (!anthropicRes.ok) {
            const errBody = await anthropicRes.text();
            console.error('[Backend API] Anthropic API Error:', anthropicRes.status, errBody);
            res.writeHead(anthropicRes.status, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                error: 'ANTHROPIC_API_ERROR',
                message: `Anthropic API returned error status ${anthropicRes.status}`,
                details: errBody,
              })
            );
            return;
          }

          const anthropicData = await anthropicRes.json();
          const generatedText =
            anthropicData.content && anthropicData.content[0] && anthropicData.content[0].text
              ? anthropicData.content[0].text
              : 'No response content returned by Claude.';

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-customers.csv',
              isRealAi: true,
              modelUsed: modelName,
              provider: 'Anthropic Claude',
            })
          );
          return;
        }
      } catch (err) {
        console.error('[Backend API] Server exception:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
    });
  } else if (req.method === 'POST' && req.url === '/api/ai/loan-decision-note') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');
        const { applicationId } = payload;

        if (!applicationId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'applicationId parameter is required' }));
          return;
        }

        const geminiApiKey = process.env.GEMINI_API_KEY ? process.env.GEMINI_API_KEY.trim() : '';
        const anthropicApiKey = process.env.ANTHROPIC_API_KEY ? process.env.ANTHROPIC_API_KEY.trim() : '';

        if (!geminiApiKey && !anthropicApiKey) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or ANTHROPIC_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or ANTHROPIC_API_KEY in backend environment or .env file.',
              isRealAi: false,
            })
          );
          return;
        }

        const app = loanApplications.find((l) => String(l.application_id).toUpperCase() === String(applicationId).trim().toUpperCase());
        if (!app) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Loan application ${applicationId} not found` }));
          return;
        }

        const cust = customers.find((c) => String(c.customer_id) === String(app.customer_id).trim());
        const custAccounts = cust ? accounts.filter((a) => String(a.customer_id) === String(cust.customer_id).trim()) : [];

        const reqAmtVal = parseFloat(app.requested_amount || 0);
        const tenureMonthsVal = parseInt(app.tenure_months || 12, 10);
        const existingEmiVal = parseFloat(app.existing_emi || 0);
        const monthlyEstEmi = tenureMonthsVal > 0 ? reqAmtVal / tenureMonthsVal : 0;
        const totalMonthlyObligation = monthlyEstEmi + existingEmiVal;
        const custIncomeVal = cust ? parseFloat(cust.monthly_income || 0) : 0;
        const dtiRatio = custIncomeVal > 0 ? ((totalMonthlyObligation / custIncomeVal) * 100).toFixed(1) : 'N/A';

        const accountsSummary = custAccounts.length > 0
          ? custAccounts.map((a, idx) => `${idx + 1}. Account ID: ${a.account_id} | Title: ${a.account_title} | Product: ${a.product} | Working Balance: ₹${parseFloat(a.working_balance || 0).toLocaleString('en-IN')} | Posting Restriction: ${a.posting_restrict || 'None'}`).join('\n')
          : 'No associated accounts found in supplied dataset.';

        const factualContext = `FACTUAL LOAN APPLICATION CONTEXT:
Application ID: ${app.application_id}
Customer ID: ${app.customer_id}
Loan Product: ${app.product}
Requested Amount: ₹${reqAmtVal.toLocaleString('en-IN')}
Tenure: ${app.tenure_months} Months
Existing EMI: ₹${existingEmiVal.toLocaleString('en-IN')}
Credit Bureau Score: ${app.credit_score}
Stated Loan Purpose: ${app.purpose}
Recorded Application Status: ${app.decision_label}

APPLICANT PROFILE (Observed CSV Fields):
Applicant Name: ${cust ? cust.name_1 : 'Not available in supplied data'}
Employment Type: ${cust ? cust.employment_type : 'Not available in supplied data'}
Declared Monthly Income: ${cust ? `₹${custIncomeVal.toLocaleString('en-IN')}` : 'Not available in supplied data'}
KYC Verification Status: ${cust ? cust.kyc_status : 'Not available in supplied data'}
Town/Country: ${cust ? cust.town_country : 'Not available in supplied data'}

ASSOCIATED ACCOUNTS (${custAccounts.length} Account(s)):
${accountsSummary}

DERIVED FINANCIAL INDICATORS (Factual Derivations):
- Estimated Monthly Principal Allocation: ₹${monthlyEstEmi.toFixed(2)} per month
- Total Monthly Debt Obligation (Est. Allocation + Existing EMI): ₹${totalMonthlyObligation.toFixed(2)} per month
- Debt-to-Income Ratio (Total Obligation vs Monthly Income): ${dtiRatio !== 'N/A' ? `${dtiRatio}%` : 'Not available in supplied data'}

UNAVAILABLE / ABSENT DATA IN SUPPLIED DATASET:
- Collateral or pledged property asset records: Not available in supplied data.
- Tax returns or bank account statement uploads: Not available in supplied data.
- Internal risk rating score or probability of default model output: Not available in supplied data.`;

        const systemPrompt = `You are a loan decision note drafting assistant for an internal banking credit and compliance platform.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the factual loan application, applicant profile, and account evidence provided in the user context data.
2. Do NOT invent facts, missing fields, or credit documents.
3. Do NOT invent collateral, tax return verification, or risk scores not present in the supplied data.
4. If required information is unavailable in the supplied data, explicitly state: 'Not available in supplied data.'
5. Do NOT calculate or infer applicant age from Date of Birth.
6. Clearly distinguish raw observed CSV data (e.g. credit_score, requested_amount, decision_label) from any derived financial indicators.
7. Format ALL monetary amounts strictly in Indian Rupees (₹). Never use '$' or USD formatting.
8. Do NOT make the final lending decision. The final decision belongs strictly to the human lending officer.

Generate a structured Loan Decision Note with these exact numbered sections:
1. Loan Application Summary
2. Applicant / Customer Context
3. Financial / Loan Evidence
4. Existing Application Status
5. Relevant Derived Indicators
6. Decision Considerations
7. Recommended Manual Checks
8. Important Limitations`;

        // PRIORITIZE GEMINI IF CONFIGURED
        if (geminiApiKey) {
          const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`;

          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }],
              },
              contents: [
                {
                  parts: [{ text: factualContext }],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 1200,
              },
            }),
          });

          if (!geminiRes.ok) {
            const errBody = await geminiRes.text();
            console.error('[Backend API] Gemini API Error:', geminiRes.status, errBody);
            res.writeHead(geminiRes.status, { 'Content-Type': 'application/json' });
            
            const errorMessage = geminiRes.status === 429
              ? 'AI generation is temporarily unavailable because the Gemini API rate limit or quota has been reached. Please try again later.'
              : `Gemini API returned error status ${geminiRes.status}`;

            res.end(
              JSON.stringify({
                error: 'GEMINI_API_ERROR',
                statusCode: geminiRes.status,
                message: errorMessage,
                details: errBody,
              })
            );
            return;
          }

          const geminiData = await geminiRes.json();
          let generatedText = '';
          try {
            generatedText = geminiData.candidates[0].content.parts[0].text;
          } catch (e) {
            generatedText = 'No response content returned by Gemini model.';
          }

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-loan_applications.csv',
              isRealAi: true,
              modelUsed: geminiModel,
              provider: 'Google Gemini',
            })
          );
          return;
        }

        // FALLBACK TO ANTHROPIC IF CONFIGURED
        if (anthropicApiKey) {
          const modelName = process.env.ANTHROPIC_MODEL || 'claude-3-7-sonnet-20250219';

          const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'x-api-key': anthropicApiKey,
              'anthropic-version': '2023-06-01',
              'content-type': 'application/json',
            },
            body: JSON.stringify({
              model: modelName,
              max_tokens: 1200,
              temperature: 0.7,
              system: systemPrompt,
              messages: [
                {
                  role: 'user',
                  content: factualContext,
                },
              ],
            }),
          });

          if (!anthropicRes.ok) {
            const errBody = await anthropicRes.text();
            console.error('[Backend API] Anthropic API Error:', anthropicRes.status, errBody);
            res.writeHead(anthropicRes.status, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                error: 'ANTHROPIC_API_ERROR',
                message: `Anthropic API returned error status ${anthropicRes.status}`,
                details: errBody,
              })
            );
            return;
          }

          const anthropicData = await anthropicRes.json();
          const generatedText =
            anthropicData.content && anthropicData.content[0] && anthropicData.content[0].text
              ? anthropicData.content[0].text
              : 'No response content returned by Claude.';

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              content: generatedText,
              generatedAt: new Date().toISOString(),
              disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
              sourceDataVersion: 'v1.0.0-loan_applications.csv',
              isRealAi: true,
              modelUsed: modelName,
              provider: 'Anthropic Claude',
            })
          );
          return;
        }
      } catch (err) {
        console.error('[Backend API] Server exception:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Route not found' }));
  }
});

server.listen(PORT, () => {
  console.log(`[Backend API] Server running on http://localhost:${PORT}`);
});
