import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { generateAIResponse, hasAnyAiProviderConfigured, sendAiError } from './server/aiProvider.js';
import { connectMongo } from './server/db/connect.js';
import { AuditEvent, LoanDecision, PayeeReview } from './server/db/index.js';
import {
  buildSessionCookie,
  clearSessionCookie,
  findActiveUserByIdentifier,
  createSessionForUser,
  getSessionFromRequest,
  removeSessionFromRequest,
  buildSafeUserShape,
  parseJsonBody,
  verifyPassword,
} from './server/auth.js';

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
console.log(`[Backend API] GROQ_API_KEY status: ${process.env.GROQ_API_KEY ? 'CONFIGURED' : 'NOT CONFIGURED'}`);


async function respondWithGroundedAi(res, { systemPrompt, factualContext, sourceDataVersion }) {
  try {
    const result = await generateAIResponse({
      systemPrompt,
      userContent: factualContext,
      maxTokens: 1200,
    });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        content: result.text,
        generatedAt: new Date().toISOString(),
        disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
        sourceDataVersion,
        isRealAi: true,
        modelUsed: result.modelUsed,
        provider: result.providerLabel,
        fallback: Boolean(result.fallback),
      })
    );
  } catch (err) {
    sendAiError(res, err);
  }
}

const server = http.createServer(async (req, res) => {
  // CORS Headers
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'POST' && req.url === '/api/auth/login') {
    try {
      await connectMongo();
      const body = await parseJsonBody(req);
      const identifier = body.email || body.employeeId || body.identifier || '';
      const password = String(body.password || '').trim();
      const rememberMe = Boolean(body.rememberMe);

      if (!identifier || !password) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', message: 'Invalid employee ID or password. Please try again.' }));
        return;
      }

      const user = await findActiveUserByIdentifier(identifier);
      const isValid = user && user.passwordHash && verifyPassword(password, user.passwordHash);
      if (!isValid) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'INVALID_CREDENTIALS', message: 'Invalid employee ID or password. Please try again.' }));
        return;
      }

      const { rawToken } = await createSessionForUser(user._id);
      const safeUser = buildSafeUserShape(user);
      const cookie = buildSessionCookie(rawToken, { rememberMe });

      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Set-Cookie': cookie,
      });
      res.end(JSON.stringify({ user: safeUser }));
    } catch (err) {
      console.error('[Backend API] /api/auth/login error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR', message: 'Unable to authenticate at this time.' }));
    }
    return;
  }

  if (req.method === 'GET' && req.url === '/api/auth/session') {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ user: null }));
        return;
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ user: buildSafeUserShape(sessionData.user) }));
    } catch (err) {
      console.error('[Backend API] /api/auth/session error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR', message: 'Unable to verify session at this time.' }));
    }
    return;
  }

  if (req.method === 'POST' && req.url === '/api/auth/logout') {
    try {
      await connectMongo();
      await removeSessionFromRequest(req);
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Set-Cookie': clearSessionCookie(),
      });
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      console.error('[Backend API] /api/auth/logout error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR', message: 'Unable to sign out at this time.' }));
    }
    return;
  }

  // E1 AUDIT EVENTS ENDPOINTS
  if (req.method === 'POST' && req.url === '/api/e1/actions') {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const body = await parseJsonBody(req);
      const { txnId, action, previousStatus, newStatus } = body;

      if (!txnId || !action || !newStatus) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'MISSING_FIELDS' }));
        return;
      }

      const auditEvent = await AuditEvent.create({
        workflow: 'E1_SUSPICIOUS_TRANSFERS',
        entityType: 'TRANSACTION',
        entityId: String(txnId).toUpperCase(),
        action,
        actingUserId: sessionData.user._id,
        actingUserName: sessionData.user.name,
        actingUserEmail: sessionData.user.email,
        actingUserRole: sessionData.user.role,
        previousStatus: previousStatus || null,
        newStatus,
      });

      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ event: auditEvent }));
    } catch (err) {
      console.error('[Backend API] /api/e1/actions error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/e1/actions')) {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const events = await AuditEvent.find({ workflow: 'E1_SUSPICIOUS_TRANSFERS' })
        .sort({ createdAt: -1 })
        .lean();

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ events }));
    } catch (err) {
      console.error('[Backend API] /api/e1/actions error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
    return;
  }

  // E3 LOAN DECISIONS ENDPOINTS
  if (req.method === 'POST' && req.url === '/api/e3/decisions') {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const body = await parseJsonBody(req);
      const { applicationId, decision } = body;

      if (!applicationId || !decision) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'MISSING_FIELDS' }));
        return;
      }

      const updated = await LoanDecision.findOneAndUpdate(
        { applicationId: String(applicationId).toUpperCase() },
        {
          applicationId: String(applicationId).toUpperCase(),
          decision,
          decidedByUserId: sessionData.user._id,
          decidedByUserName: sessionData.user.name,
        },
        { upsert: true, new: true }
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ decision: updated }));
    } catch (err) {
      console.error('[Backend API] /api/e3/decisions error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/e3/decisions')) {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const decisions = await LoanDecision.find({}).lean();
      const decisionMap = {};
      decisions.forEach((d) => {
        decisionMap[d.applicationId] = d.decision;
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ decisions: decisionMap }));
    } catch (err) {
      console.error('[Backend API] /api/e3/decisions error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
    return;
  }

  // E4 PAYEE REVIEWS ENDPOINTS
  if (req.method === 'POST' && req.url === '/api/e4/reviews') {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const body = await parseJsonBody(req);
      const { transactionId, reviewStatus } = body;

      if (!transactionId || !reviewStatus) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'MISSING_FIELDS' }));
        return;
      }

      const updated = await PayeeReview.findOneAndUpdate(
        { transactionId: String(transactionId).toUpperCase() },
        {
          transactionId: String(transactionId).toUpperCase(),
          reviewStatus,
          reviewedByUserId: sessionData.user._id,
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
        { upsert: true, new: true }
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ review: updated }));
    } catch (err) {
      console.error('[Backend API] /api/e4/reviews error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
    return;
  }

  if (req.method === 'GET' && req.url.startsWith('/api/e4/reviews')) {
    try {
      await connectMongo();
      const sessionData = await getSessionFromRequest(req);
      if (!sessionData || !sessionData.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'UNAUTHORIZED' }));
        return;
      }

      const reviews = await PayeeReview.find({}).lean();
      const reviewMap = {};
      reviews.forEach((r) => {
        reviewMap[r.transactionId] = r.reviewStatus;
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ reviews: reviewMap }));
    } catch (err) {
      console.error('[Backend API] /api/e4/reviews error:', err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'SERVER_ERROR' }));
    }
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

        if (!hasAnyAiProviderConfigured()) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or GROQ_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or GROQ_API_KEY in backend environment or .env file.',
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
        await respondWithGroundedAi(res, {
          systemPrompt,
          factualContext,
          sourceDataVersion: 'v1.0.0-transactions.csv',
        });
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

        if (!hasAnyAiProviderConfigured()) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or GROQ_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or GROQ_API_KEY in backend environment or .env file.',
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
        await respondWithGroundedAi(res, {
          systemPrompt,
          factualContext,
          sourceDataVersion: 'v1.0.0-customers.csv',
        });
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

        if (!hasAnyAiProviderConfigured()) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or GROQ_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or GROQ_API_KEY in backend environment or .env file.',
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
        await respondWithGroundedAi(res, {
          systemPrompt,
          factualContext,
          sourceDataVersion: 'v1.0.0-loan_applications.csv',
        });
      } catch (err) {
        console.error('[Backend API] Server exception:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
    });
  } else if (req.method === 'POST' && req.url === '/api/ai/payee-risk-note') {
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

        if (!hasAnyAiProviderConfigured()) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or GROQ_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or GROQ_API_KEY in backend environment or .env file.',
              isRealAi: false,
            })
          );
          return;
        }

        const txn = transactions.find((t) => String(t.txn_id).toUpperCase() === String(txnId).trim().toUpperCase());
        if (!txn) {
          res.writeHead(404, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Transaction ${txnId} not found` }));
          return;
        }

        if (txn.txn_type !== 'DEBIT') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: `Transaction ${txnId} is not a DEBIT and cannot be treated as a first-time payee transfer case` }));
          return;
        }

        const customerId = String(txn.customer_id || '').trim();
        const counterparty = String(txn.counterparty || '').trim();

        const priorDebits = transactions
          .filter((t) => {
            if (t.txn_type !== 'DEBIT') return false;
            if (String(t.customer_id).trim() !== customerId) return false;
            if (String(t.counterparty || '').trim() !== counterparty) return false;
            const dateCmp = String(t.txn_date || '').localeCompare(String(txn.txn_date || ''));
            if (dateCmp < 0) return true;
            if (dateCmp > 0) return false;
            return String(t.txn_id || '').localeCompare(String(txn.txn_id || '')) < 0;
          })
          .sort((a, b) => {
            const d = String(a.txn_date || '').localeCompare(String(b.txn_date || ''));
            if (d !== 0) return d;
            return String(a.txn_id || '').localeCompare(String(b.txn_id || ''));
          });

        const isFirstTimePayee = priorDebits.length === 0;
        if (!isFirstTimePayee) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: `Transaction ${txnId} is not a first-time payee case. Earlier DEBIT(s) exist for customer ${customerId} and counterparty '${counterparty}'.`,
            })
          );
          return;
        }

        const cust = customers.find((c) => String(c.customer_id) === customerId);
        const acc = accounts.find((a) => String(a.account_id) === String(txn.account_id).trim());
        const absAmount = Math.abs(parseFloat(txn.amount || 0));
        const custIncomeVal = cust ? parseFloat(cust.monthly_income || 0) : 0;
        const incomeRatio = custIncomeVal > 0 ? (absAmount / custIncomeVal).toFixed(2) : 'N/A';
        const workingBal = acc ? parseFloat(acc.working_balance || 0) : 0;
        const drainPct = workingBal > 0 ? ((absAmount / workingBal) * 100).toFixed(1) : 'N/A';

        const derivedLines = [];
        derivedLines.push(`- First-Time Payee Flag: YES (no earlier DEBIT for customer_id=${customerId} + counterparty='${counterparty}'). This is an observed/derived signal only — not proof of fraud.`);
        if (incomeRatio !== 'N/A') {
          derivedLines.push(`- Transfer Amount vs Declared Monthly Income Ratio: ${incomeRatio}x`);
        } else {
          derivedLines.push('- Transfer Amount vs Declared Monthly Income Ratio: Not available in supplied data.');
        }
        if (drainPct !== 'N/A') {
          derivedLines.push(`- Working Balance Drain Ratio: ${drainPct}% of account working_balance`);
        } else {
          derivedLines.push('- Working Balance Drain Ratio: Not available in supplied data.');
        }

        const factualContext = `FACTUAL FIRST-TIME PAYEE TRANSFER CONTEXT:
Transaction ID: ${txn.txn_id}
Account ID: ${txn.account_id}
Customer ID: ${txn.customer_id}
Txn Date: ${txn.txn_date}
Value Date: ${txn.value_date}
Amount (absolute): ₹${absAmount.toLocaleString('en-IN')}
Txn Type: ${txn.txn_type}
Payee / Beneficiary Counterparty: ${txn.counterparty || 'Not available in supplied data'}
Narrative: ${txn.narrative || 'Not available in supplied data'}
Channel: ${txn.channel || 'Not available in supplied data'}
Ground-Truth Flag (is_suspicious): ${txn.is_suspicious === 'Y' ? 'Y (FLAGGED SUSPICIOUS)' : 'N (NORMAL)'}

CUSTOMER CONTEXT (Observed CSV Fields):
Customer Name: ${cust ? cust.name_1 : 'Not available in supplied data'}
KYC Status: ${cust ? cust.kyc_status : 'Not available in supplied data'}
Employment Type: ${cust ? cust.employment_type : 'Not available in supplied data'}
Declared Monthly Income: ${cust ? `₹${custIncomeVal.toLocaleString('en-IN')}` : 'Not available in supplied data'}
Town/Country: ${cust ? cust.town_country : 'Not available in supplied data'}
Nationality: ${cust ? cust.nationality : 'Not available in supplied data'}
Residence: ${cust ? cust.residence : 'Not available in supplied data'}

ACCOUNT CONTEXT (Observed CSV Fields):
Account Title: ${acc ? acc.account_title : 'Not available in supplied data'}
Product: ${acc ? acc.product : 'Not available in supplied data'}
Currency: ${acc ? acc.currency : 'Not available in supplied data'}
Working Balance: ${acc ? `₹${workingBal.toLocaleString('en-IN')}` : 'Not available in supplied data'}
Posting Restriction: ${acc ? (acc.posting_restrict || 'None') : 'Not available in supplied data'}
Opening Date: ${acc ? acc.opening_date : 'Not available in supplied data'}

DERIVED INDICATORS (Factual Derivations — clearly labeled):
${derivedLines.join('\n')}
- Prior DEBIT count to this counterparty for this customer: 0

UNAVAILABLE / ABSENT DATA IN SUPPLIED DATASET:
- Payee bank name / SWIFT / BIC: Not available in supplied data.
- Payee country / jurisdiction registry: Not available in supplied data.
- Sanctions / watchlist screening results: Not available in supplied data.
- Static payee risk score: Not available in supplied data.
- Separate payee master account number (beyond counterparty string): Not available in supplied data.`;

        const systemPrompt = `You are a first-time payee risk note drafting assistant for an internal banking operations and compliance platform.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the factual company evidence provided in the user context data.
2. Do NOT invent facts, missing fields, or payee information.
3. Do NOT invent sanctions results, watchlist matches, SWIFT/BIC details, beneficiary bank names, payee country, or payee risk scores.
4. Do NOT claim fraud. Do NOT claim that a first-time payee is automatically suspicious.
5. First-time status is an observed/derived ledger signal only — not proof of misconduct.
6. Clearly distinguish raw observed CSV data from derived indicators.
7. If required information is unavailable in the supplied data, explicitly state: 'Not available in supplied data.'
8. Format ALL monetary amounts strictly in Indian Rupees (₹). Never use '$' or USD formatting.
9. Do NOT make the final compliance decision. The final decision belongs strictly to the human compliance officer.

Generate a structured First-Time Payee Risk Note with these exact numbered sections:
1. Transfer Summary
2. Payee / Counterparty Evidence
3. Customer Context
4. Account Context
5. First-Time Assessment
6. Relevant Derived Indicators
7. Recommended Manual Checks
8. Important Limitations`;
        await respondWithGroundedAi(res, {
          systemPrompt,
          factualContext,
          sourceDataVersion: 'v1.0.0-transactions.csv',
        });
      } catch (err) {
        console.error('[Backend API] Server exception:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'SERVER_ERROR', message: err.message }));
      }
    });
  } else if (req.method === 'POST' && req.url === '/api/ai/compliance-summary') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', async () => {
      try {
        const payload = JSON.parse(body || '{}');

        if (!hasAnyAiProviderConfigured()) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              error: 'MISSING_API_KEY',
              message: 'AI integration code is ready, but no LLM API key (GEMINI_API_KEY or GROQ_API_KEY) is configured.',
              details: 'Please set GEMINI_API_KEY or GROQ_API_KEY in backend environment or .env file.',
              isRealAi: false,
            })
          );
          return;
        }

        // Calculate verified backend metrics
        const totalTxns = transactions.length;
        const flaggedTxns = transactions.filter((t) => t.is_suspicious === 'Y').length;
        const normalTxns = transactions.filter((t) => t.is_suspicious !== 'Y').length;
        const totalVolume = transactions.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount) || 0), 0);

        const totalCust = customers.length;
        const pendingKyc = customers.filter((c) => c.kyc_status === 'PENDING').length;
        const expiredKyc = customers.filter((c) => c.kyc_status === 'EXPIRED').length;
        const completeKyc = customers.filter((c) => c.kyc_status === 'COMPLETE').length;

        const totalLoans = loanApplications.length;
        const approvedLoans = loanApplications.filter((l) =>
          ['APPROVE', 'APPROVED'].includes(String(l.decision_label || '').toUpperCase())
        ).length;
        const rejectedLoans = loanApplications.filter((l) =>
          ['REJECT', 'REJECTED'].includes(String(l.decision_label || '').toUpperCase())
        ).length;
        const loansReview = loanApplications.filter((l) =>
          ['REFER', 'REFER_FOR_REVIEW'].includes(String(l.decision_label || '').toUpperCase())
        ).length;

        // Derive First-Time Payee Cases
        const firstTimePayeeCases = transactions.filter((t) => {
          if (t.txn_type !== 'DEBIT') return false;
          const customerId = String(t.customer_id || '').trim();
          const counterparty = String(t.counterparty || '').trim();
          const priorDebits = transactions.filter((p) => {
            if (p.txn_type !== 'DEBIT') return false;
            if (String(p.customer_id).trim() !== customerId) return false;
            if (String(p.counterparty || '').trim() !== counterparty) return false;
            const dateCmp = String(p.txn_date || '').localeCompare(String(t.txn_date || ''));
            if (dateCmp < 0) return true;
            if (dateCmp > 0) return false;
            return String(p.txn_id || '').localeCompare(String(t.txn_id || '')) < 0;
          });
          return priorDebits.length === 0;
        });

        const flaggedFirstTime = firstTimePayeeCases.filter((t) => t.is_suspicious === 'Y').length;
        const normalFirstTime = firstTimePayeeCases.filter((t) => t.is_suspicious !== 'Y').length;

        // Channel Breakdown
        const channelsPresent = [...new Set(transactions.map((t) => t.channel).filter(Boolean))].sort();
        const channelSummary = channelsPresent
          .map((ch) => {
            const rows = transactions.filter((t) => t.channel === ch);
            const vol = rows.reduce((s, t) => s + Math.abs(parseFloat(t.amount) || 0), 0);
            const flg = rows.filter((t) => t.is_suspicious === 'Y').length;
            return `- ${ch}: ${rows.length} Txns | Volume: ₹${vol.toLocaleString('en-IN')} | Flagged: ${flg}`;
          })
          .join('\n');

        const auditActivityCount = payload.totalRecordedActions || (payload.auditLog ? payload.auditLog.length : 0);
        const escalatedCount = payload.escalatedCases || 0;

        const factualContext = `FACTUAL COMPLIANCE & RISK METRICS (Verified Company Ledger):

TRANSACTION METRICS:
- Total Transactions: ${totalTxns}
- Flagged / Suspicious Transactions (is_suspicious = Y): ${flaggedTxns}
- Normal Transactions (is_suspicious = N): ${normalTxns}
- Total Transaction Volume: ₹${totalVolume.toLocaleString('en-IN')}

TRANSACTION CHANNEL ANALYSIS:
${channelSummary || 'Not available in supplied data'}

CUSTOMER & KYC STATUS:
- Total Customers: ${totalCust}
- Completed KYC: ${completeKyc}
- Pending KYC: ${pendingKyc}
- Expired KYC: ${expiredKyc}

LOAN APPLICATION PORTFOLIO:
- Total Loan Applications: ${totalLoans}
- Approved Loans: ${approvedLoans}
- Rejected Loans: ${rejectedLoans}
- Loans Requiring Review (REFER_FOR_REVIEW): ${loansReview}

FIRST-TIME PAYEE CASES (Derived Signal):
- Total First-Time Payee Cases: ${firstTimePayeeCases.length}
- Flagged First-Time Payee Cases: ${flaggedFirstTime}
- Normal First-Time Payee Cases: ${normalFirstTime}
- Note: First-time status is a derived indicator — not automatic proof of misconduct.

COMPLIANCE OFFICER & AUDIT ACTIVITY:
- Persisted Compliance Actions / Audit Events: ${auditActivityCount}
- Escalated Cases Recorded: ${escalatedCount}

DATA LIMITATIONS & UNKNOWN FIELDS:
- Real-time sanctions / watchlist screening feeds: Not available in supplied data.
- Physical identity document scan files: Not available in supplied data.
- Third-party credit score bureau APIs: Not available in supplied data.`;

        const systemPrompt = `You are an AI compliance management assistant for an internal banking operations platform.

STRICT GROUNDING & COMPLIANCE RULES:
1. Use ONLY the factual metrics and evidence provided in the user context data.
2. Every number must come directly from the supplied backend evidence.
3. Do NOT invent risk scores, statistics, customer records, or audit actions.
4. Do NOT claim a transaction is fraudulent merely because it is flagged.
5. First-time payee status is an observed/derived indicator, not proof of misconduct or automatic suspicion.
6. Clearly distinguish verified facts from AI analytical interpretation.
7. Format ALL monetary amounts strictly in Indian Rupees (₹). Never use '$' or USD formatting.
8. If information is unavailable in the supplied context, explicitly state: 'Not available in supplied data.'
9. Do NOT make the final compliance decision. The final decision belongs strictly to the human compliance officer.

PROHIBITED UNSUPPORTED CONCLUSIONS (CRITICAL):
10. Do NOT invent or assign an overall risk rating (e.g. "Low risk", "Moderate risk", "High risk", "elevated risk posture") unless an explicit calculated risk score or rating is present in the supplied backend evidence. If no overall risk score exists in the evidence, state exactly: "No overall risk rating is calculated from the supplied data."
11. Do NOT describe pending or expired KYC as proof or indication of illicit activity, fraud, money laundering, or regulatory breach. Describe KYC counts factually — e.g. "23 customers have pending KYC and 17 have expired KYC. These cases require officer review because their KYC status is not currently complete." Use the actual counts from the supplied evidence.
12. Do NOT claim that IB, RTGS, SWIFT, or any transaction channel is inherently high-risk merely because it has a high count of flagged transactions. Instead, report channel counts factually — e.g. "IB, RTGS and SWIFT have the highest counts of flagged transactions in the supplied data. Channel frequency alone does not establish that a channel is inherently high-risk."
13. Do NOT claim fraud, illicit activity, regulatory non-compliance, sanctions exposure, or money laundering unless the supplied evidence explicitly supports such a statement. Flagged transactions, pending KYC, and first-time payee status are operational signals requiring review — not confirmed misconduct.
14. In section 5 (Transaction Risk), use factual counts from the evidence — e.g. "49 of 650 transactions are flagged in the supplied data." Do not extrapolate beyond the supplied counts.

OUTPUT FORMAT (CRITICAL — follow exactly):
- Produce ONE concise compliance-management summary only. Do not generate a second copy, alternate version, recap, or duplicate of the summary.
- The response MUST contain exactly 8 numbered sections — no more, no fewer.
- Use these exact section numbers and titles (copy verbatim):
  1. Overall Compliance Status
  2. Key Risk Areas
  3. Highest-Priority Items
  4. KYC Concerns
  5. Transaction Risk
  6. Loan Review Workload
  7. Recommended Officer Focus
  8. Data Limitations
- Start directly with "1. Overall Compliance Status". Do not add introductory text, preamble, or closing remarks (e.g. do not write "Here is the summary", "Here is another summary", or "In conclusion").
- Do not add a section 9 or any content after section 8. Stop immediately after completing section 8.
- Do not repeat, restate, or re-list the 8 sections anywhere in the response.

Section content guidance:
1. Overall Compliance Status — summarize verified metrics only; if no overall risk score exists in the evidence, include "No overall risk rating is calculated from the supplied data."
2. Key Risk Areas — describe areas requiring officer attention based on supplied counts; do not assign Low/Moderate/High ratings.
3. Highest-Priority Items — list items by supplied counts and audit activity; no unsupported misconduct claims.
4. KYC Concerns — factual pending/expired counts and review need only; no illicit-activity language.
5. Transaction Risk — factual flagged vs total transaction counts; no fraud or laundering claims from flags alone.
6. Loan Review Workload — factual loan decision counts from the evidence.
7. Recommended Officer Focus — practical review priorities grounded in supplied metrics only.
8. Data Limitations — restate known gaps from the evidence (sanctions feeds, document scans, bureau APIs, etc.).`;

        await respondWithGroundedAi(res, {
          systemPrompt,
          factualContext,
          sourceDataVersion: 'v1.0.0-compliance-snapshot',
        });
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
