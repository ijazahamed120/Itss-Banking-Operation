/**
 * Minimal Audit Log Service for Stage 3 E1 Compliance Actions
 */

const AUDIT_STORAGE_KEY = 'itss_e1_audit_log';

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
