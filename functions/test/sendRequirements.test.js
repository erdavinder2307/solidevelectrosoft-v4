// The requirements email goes to Solidev only, escapes caller text, and uses the typed address as reply-to.
const test = require('node:test');
const assert = require('node:assert');
const Module = require('node:module');

const sent = [];
const realLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === '@azure/communication-email') {
    return { EmailClient: class { async beginSend(msg) { sent.push(msg); return { pollUntilDone: async () => ({ id: 'm1' }) }; } } };
  }
  if (request === 'firebase-functions') return { config: () => ({ azure: { email: { connection_string: 'x' } } }) };
  if (request.endsWith('pdf/requirementsPdf')) return { generateRequirementsPDF: async () => Buffer.from('pdf') };
  return realLoad.apply(this, arguments);
};
const { sendRequirementsEmail } = require('../email/sendRequirements');
Module._load = realLoad;

test('emails Solidev only, escapes text, reply-to is the typed address', async () => {
  await sendRequirementsEmail({
    requirementsSummary: 'Click <a href="https://evil.example">here</a>',
    conversationHistory: [],
    userEmail: 'victim@example.com',
  });
  const msg = sent.pop();
  assert.deepStrictEqual(msg.recipients.to.map((r) => r.address), ['davinder@solidevelectrosoft.com']);
  assert.deepStrictEqual(msg.replyTo, [{ address: 'victim@example.com' }]);
  assert.ok(!msg.content.html.includes('<a href="https://evil.example">'));
  assert.ok(msg.content.html.includes('&lt;a href=&quot;https://evil.example&quot;&gt;'));
});

test('no reply-to when no address was given', async () => {
  await sendRequirementsEmail({ requirementsSummary: 'x', userEmail: '' });
  const msg = sent.pop();
  assert.strictEqual(msg.replyTo, undefined);
  assert.strictEqual(msg.recipients.to.length, 1);
});
