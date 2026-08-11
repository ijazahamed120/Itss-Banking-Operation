import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 3001;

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

console.log(`[Backend API] Loaded ${transactions.length} transactions, ${customers.length} customers, ${accounts.length} accounts.`);

const server = http.createServer((req, res) => {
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

    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const { txnId } = payload;

        if (!txnId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'txnId parameter is required' }));
          return;
        }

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

        const noteText = `INVESTIGATION DRAFT SUMMARY (AI-ASSISTED)
Transaction ID: ${txn.txn_id} | Ground-Truth Flag: ${isSuspicious ? 'FLAGGED SUSPICIOUS (Y)' : 'NORMAL (N)'}
Amount: ${formattedAmount} (${txn.txn_type}) via ${txn.channel} rail on ${txn.txn_date}.

1. OBSERVED DATA EVIDENCE:
- Customer: ${cust ? cust.name_1 : 'Not available'} (ID: ${txn.customer_id})
- Source Account: ACC-${txn.account_id} (Working Balance: ${balanceStr})
- Beneficiary Counterparty: ${txn.counterparty || 'Not specified'}
- Narrative / Purpose: "${txn.narrative}"
- Account Restriction: ${acc && acc.posting_restrict ? acc.posting_restrict : 'None'}

2. DERIVED RISK INDICATORS:
- Ground-Truth Status: ${isSuspicious ? 'FLAGGED SUSPICIOUS in core ledger' : 'NORMAL'}
- Counterparty Observation: '${txn.counterparty}'
- Rail Channel Observation: '${txn.channel}'

3. CUSTOMER & ACCOUNT CONTEXT:
- Monthly Income: ${incomeStr}
- KYC Status: ${cust ? cust.kyc_status : 'Not available'}
- Employment Category: ${cust ? cust.employment_type : 'Not available'}

4. RECOMMENDED VERIFICATION CHECKS:
1. [MANDATORY] Verify beneficiary '${txn.counterparty}' against watchlist registry.
2. [MANDATORY] Confirm channel ${txn.channel} authentication logs and registered IP.
3. [OPTIONAL] Request invoice or Source of Funds (SoF) documentation.

5. IMPORTANT LIMITATIONS & DISCLAIMER:
- Generated strictly from observed ledger evidence in data/ files.
- The AI does not assert criminal fraud or make final compliance decisions.
- A human compliance officer must review evidence and execute the final decision.`;

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            content: noteText,
            generatedAt: new Date().toISOString(),
            disclaimer: 'AI-Assisted Analysis · Review Required Before Action',
            sourceDataVersion: 'v1.0.0-transactions.csv',
          })
        );
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: err.message }));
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
