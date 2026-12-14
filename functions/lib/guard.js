/**
 * Abuse guards for the public website functions (11 Dec 2026 security review).
 * Pure helpers (validation, escaping, per-IP limiter) plus a Firestore daily cap, so tests can
 * drive them without Firebase.
 */

const LIMITS = {
  userMessage: 4000,
  historyMessages: 60,
  historyMessageChars: 8000,
  historyTotalChars: 80000,
  summaryChars: 20000,
};

/** Escapes text for HTML email bodies. */
function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

/** A plain, single-line email address up to 254 chars, else ''. */
function cleanEmail(value) {
  const v = typeof value === 'string' ? value.trim() : '';
  return v.length <= 254 && EMAIL_RE.test(v) ? v : '';
}

/** Checks a chat history: array of {role: 'user'|'assistant', content: string} within the limits. */
function validHistory(history) {
  if (history === undefined || history === null) return { ok: true, value: [] };
  if (!Array.isArray(history) || history.length > LIMITS.historyMessages) {
    return { ok: false, error: 'conversationHistory is too long or invalid' };
  }
  let total = 0;
  const value = [];
  for (const m of history) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') {
      return { ok: false, error: 'conversationHistory has an invalid message' };
    }
    if (m.content.length > LIMITS.historyMessageChars) {
      return { ok: false, error: 'a conversation message is too long' };
    }
    total += m.content.length;
    value.push({ role: m.role, content: m.content });
  }
  if (total > LIMITS.historyTotalChars) return { ok: false, error: 'conversationHistory is too long' };
  return { ok: true, value };
}

/** Sliding-window limiter on wall-clock timestamps, in memory per function instance. */
function createRateLimiter({ limit, windowMs, now = Date.now }) {
  const hits = new Map();
  return function allow(key) {
    const t = now();
    const recent = (hits.get(key) || []).filter((ts) => t - ts < windowMs);
    if (recent.length >= limit) {
      hits.set(key, recent);
      return false;
    }
    recent.push(t);
    hits.set(key, recent);
    if (hits.size > 5000) {
      for (const [k, list] of hits) if (!list.some((ts) => t - ts < windowMs)) hits.delete(k);
    }
    return true;
  };
}

/** The caller's IP: Cloud Functions puts it in req.ip; IPv6 is grouped by /64. */
function clientKey(req) {
  const ip = String(req.ip || (req.headers && req.headers['x-forwarded-for']) || 'unknown').split(',')[0].trim();
  return ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip;
}

/**
 * Daily cap shared by all instances: a Firestore counter doc per function per UTC day.
 * Returns true while under `max`. Fails closed (false) if Firestore errors.
 */
async function underDailyCap(db, name, max, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const ref = db.collection('functionUsage').doc(`${name}-${day}`);
  try {
    return await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const count = snap.exists ? snap.data().count || 0 : 0;
      if (count >= max) return false;
      tx.set(ref, { name, day, count: count + 1 }, { merge: true });
      return true;
    });
  } catch (err) {
    console.error(`daily cap check failed for ${name}:`, err && err.code ? err.code : 'error');
    return false;
  }
}

module.exports = { LIMITS, escapeHtml, cleanEmail, validHistory, createRateLimiter, clientKey, underDailyCap };
