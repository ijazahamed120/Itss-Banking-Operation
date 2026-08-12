/**
 * Minimal Audit Log Service for Stage 3 E1 Compliance Actions
 */

const AUDIT_STORAGE_KEY = 'itss_e1_audit_log';

/** E1 officer compliance actions recorded via recordAuditEvent */
export const E1_COMPLIANCE_ACTIONS = [
  'Mark Reviewed',
  'Clear Flag',
  'Escalate Case',
  'Refer for Review',
];

/**
 * Record a compliance action audit event
 * @param {object} event - { txnId, action, actingUser, previousStatus, newStatus }
 * @returns {object} recorded audit log entry
 */
export function recordAuditEvent({ txnId, action, actingUser, previousStatus, newStatus }) {
  const auditEntry = {
    id: `AUDIT-${Date.now()}`,
    txnId,
    action,
    actingUser: actingUser ? { name: actingUser.name, role: actingUser.role, email: actingUser.email } : 'Unknown User',
    timestamp: new Date().toISOString(),
    previousStatus,
    newStatus,
  };

  try {
    const existing = getAuditLog();
    const updated = [auditEntry, ...existing];
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('Failed to persist audit log event:', e);
  }

  return auditEntry;
}

/**
 * Retrieve all audit log entries
 * @returns {Array<object>}
 */
export function getAuditLog() {
  try {
    const raw = localStorage.getItem(AUDIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export const getAuditEvents = getAuditLog;

/**
 * Latest E1 compliance action status for a transaction, derived from the E1 audit log.
 * Audit entries are stored newest-first.
 * @param {string} txnId
 * @returns {string|null} e.g. 'REVIEWED' | 'CLEARED' | 'ESCALATED' | 'REFERRED'
 */
export function getLatestE1ActionStatus(txnId) {
  if (!txnId) return null;
  const targetId = String(txnId).trim().toUpperCase();
  const event = getAuditLog().find(
    (e) =>
      String(e.txnId || '').toUpperCase() === targetId &&
      E1_COMPLIANCE_ACTIONS.includes(e.action) &&
      e.newStatus
  );
  return event ? event.newStatus : null;
}

/**
 * Map of txn_id → latest E1 compliance action status from the audit log.
 * @returns {Record<string, string>}
 */
export function getE1ActionStatusMap() {
  const map = {};
  for (const e of getAuditLog()) {
    const id = String(e.txnId || '').toUpperCase();
    if (!id || map[id]) continue;
    if (!E1_COMPLIANCE_ACTIONS.includes(e.action) || !e.newStatus) continue;
    map[id] = e.newStatus;
  }
  return map;
}

/**
 * Resolve display case status for an E1 transaction (persisted action or ledger default).
 * @param {object} transaction
 * @returns {string}
 */
export function resolveE1CaseStatus(transaction) {
  if (!transaction) return 'NORMAL';
  const persisted = getLatestE1ActionStatus(transaction.txn_id);
  if (persisted) return persisted;
  return transaction.is_suspicious === 'Y' ? 'FLAGGED' : 'NORMAL';
}
