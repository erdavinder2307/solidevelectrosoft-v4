// Deploy shape and HTTP behaviour of the two public functions, without Firebase or network access.
const test = require('node:test');
const assert = require('node:assert');
const { EventEmitter } = require('node:events');

process.env.GCLOUD_PROJECT = 'demo-test';
const fns = require('../index');
const { callClaudeAI } = require('../ai/claudeHandler');
const { sendRequirementsEmail } = require('../email/sendRequirements');

/** Calls a function and resolves with its status and JSON body. */
function call(fn, { method = 'POST', body = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = { method, body, headers: { origin: 'https://example.com' }, ip: '1.2.3.4' };
    const res = Object.assign(new EventEmitter(), {
      statusCode: 200,
      setHeader() {},
      getHeader() {},
      status(code) { this.statusCode = code; return this; },
      json(data) { resolve({ status: this.statusCode, data }); this.emit('finish'); return this; },
      end() { resolve({ status: this.statusCode }); this.emit('finish'); },
    });
    Promise.resolve(fn(req, res)).catch(reject);
  });
}

test('both functions stay 1st Gen with the same limits and only their own secret', () => {
  const secrets = { aiRequest: 'ANTHROPIC_API_KEY', sendRequirements: 'AZURE_EMAIL_CONNECTION_STRING' };
  assert.deepStrictEqual(Object.keys(fns).sort(), Object.keys(secrets).sort());
  for (const [name, secret] of Object.entries(secrets)) {
    const endpoint = fns[name].__endpoint;
    assert.strictEqual(endpoint.platform, 'gcfv1');
    assert.strictEqual(endpoint.maxInstances, 3);
    assert.strictEqual(endpoint.timeoutSeconds, 120);
    assert.deepStrictEqual(endpoint.secretEnvironmentVariables.map((s) => s.key), [secret]);
  }
});

test('requests are still validated before any key is read', async () => {
  assert.strictEqual((await call(fns.aiRequest, { method: 'GET' })).status, 405);
  assert.deepStrictEqual(await call(fns.aiRequest), { status: 400, data: { error: 'userMessage is required' } });
  assert.deepStrictEqual(await call(fns.sendRequirements), {
    status: 400, data: { error: 'requirementsSummary is required' },
  });
});

test('a missing secret gives an error that names it', async () => {
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.AZURE_EMAIL_CONNECTION_STRING;
  await assert.rejects(callClaudeAI('hi'), /secrets:set ANTHROPIC_API_KEY/);
  await assert.rejects(sendRequirementsEmail({ requirementsSummary: 'x' }), /secrets:set AZURE_EMAIL_CONNECTION_STRING/);
});
