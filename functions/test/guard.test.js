// node --test functions/test  (11 Dec 2026 security fixes)
const test = require('node:test');
const assert = require('node:assert');
const { escapeHtml, cleanEmail, validHistory, createRateLimiter, clientKey, underDailyCap, LIMITS } = require('../lib/guard');

test('escapeHtml neutralises markup', () => {
  assert.strictEqual(escapeHtml('<a href="x">hi</a> & \'q\''), '&lt;a href=&quot;x&quot;&gt;hi&lt;/a&gt; &amp; &#39;q&#39;');
  assert.strictEqual(escapeHtml(undefined), '');
});

test('cleanEmail keeps plain addresses only', () => {
  assert.strictEqual(cleanEmail(' a.b@example.com '), 'a.b@example.com');
  assert.strictEqual(cleanEmail('Not provided'), '');
  assert.strictEqual(cleanEmail('a@b.com\nBcc: x@y.com'), '');
  assert.strictEqual(cleanEmail(42), '');
});

test('validHistory accepts normal chats and refuses oversized or odd ones', () => {
  assert.deepStrictEqual(validHistory(undefined), { ok: true, value: [] });
  const ok = validHistory([{ role: 'user', content: 'hi', extra: 1 }, { role: 'assistant', content: 'hello' }]);
  assert.ok(ok.ok);
  assert.deepStrictEqual(ok.value[0], { role: 'user', content: 'hi' });
  assert.ok(!validHistory([{ role: 'system', content: 'x' }]).ok);
  assert.ok(!validHistory('nope').ok);
  assert.ok(!validHistory(Array.from({ length: LIMITS.historyMessages + 1 }, () => ({ role: 'user', content: 'x' }))).ok);
  assert.ok(!validHistory([{ role: 'user', content: 'x'.repeat(LIMITS.historyMessageChars + 1) }]).ok);
});

test('rate limiter uses wall-clock windows', () => {
  let t = 0;
  const allow = createRateLimiter({ limit: 2, windowMs: 1000, now: () => t });
  assert.ok(allow('ip'));
  assert.ok(allow('ip'));
  assert.ok(!allow('ip'));
  assert.ok(allow('other'));
  t = 1001;
  assert.ok(allow('ip'));
});

test('clientKey groups IPv6 by /64', () => {
  assert.strictEqual(clientKey({ ip: '2001:db8:1:2:aaaa::1' }), '2001:db8:1:2');
  assert.strictEqual(clientKey({ ip: '2001:db8:1:2:bbbb::9' }), '2001:db8:1:2');
  assert.strictEqual(clientKey({ ip: '1.2.3.4' }), '1.2.3.4');
});

function fakeDb(start = 0, fail = false) {
  const store = { count: start };
  return {
    store,
    collection: () => ({ doc: () => ({}) }),
    runTransaction: async (fn) => {
      if (fail) throw Object.assign(new Error('down'), { code: 'unavailable' });
      return fn({
        get: async () => ({ exists: true, data: () => ({ count: store.count }) }),
        set: (_ref, data) => { store.count = data.count; },
      });
    },
  };
}

test('daily cap counts and stops at the max', async () => {
  const db = fakeDb(0);
  assert.ok(await underDailyCap(db, 'x', 2));
  assert.ok(await underDailyCap(db, 'x', 2));
  assert.ok(!(await underDailyCap(db, 'x', 2)));
});

test('daily cap fails closed when Firestore errors', async () => {
  assert.ok(!(await underDailyCap(fakeDb(0, true), 'x', 5)));
});
