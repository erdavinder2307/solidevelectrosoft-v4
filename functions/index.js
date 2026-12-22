// 1st Gen API: since firebase-functions v6 the package root is the 2nd Gen API.
const functions = require('firebase-functions/v1');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const cors = require('cors')({ origin: true });
const { callClaudeAI } = require('./ai/claudeHandler');
const { sendRequirementsEmail } = require('./email/sendRequirements');
const { LIMITS, cleanEmail, validHistory, createRateLimiter, clientKey, underDailyCap } = require('./lib/guard');
const { ANTHROPIC_API_KEY, AZURE_EMAIL_CONNECTION_STRING } = require('./lib/secrets');

// Security (11 Dec 2026): both functions are public, so each has a per-IP limit (per instance),
// a daily cap shared by all instances (Firestore counter) and size limits. Override the caps
// with AI_DAILY_CAP / REQUIREMENTS_DAILY_CAP.
const AI_DAILY_CAP = Number(process.env.AI_DAILY_CAP) || 300;
const REQUIREMENTS_DAILY_CAP = Number(process.env.REQUIREMENTS_DAILY_CAP) || 30;
const allowAi = createRateLimiter({ limit: 30, windowMs: 10 * 60 * 1000 });
const allowRequirements = createRateLimiter({ limit: 3, windowMs: 60 * 60 * 1000 });
const publicRuntime = { maxInstances: 3, timeoutSeconds: 120 };

// Initialize Firebase Admin
initializeApp();

/**
 * Firebase Function: AI Chat Request
 * Endpoint: /api/ai-request
 * Calls Claude Sonnet API with strict requirements-gathering prompt
 */
exports.aiRequest = functions.runWith({ ...publicRuntime, secrets: [ANTHROPIC_API_KEY] }).https.onRequest((req, res) => {
  cors(req, res, async () => {
    // Only allow POST
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { userMessage, conversationHistory = [] } = req.body || {};

      if (typeof userMessage !== 'string' || !userMessage.trim()) {
        return res.status(400).json({ error: 'userMessage is required' });
      }
      if (userMessage.length > LIMITS.userMessage) {
        return res.status(400).json({ error: 'userMessage is too long' });
      }
      const history = validHistory(conversationHistory);
      if (!history.ok) {
        return res.status(400).json({ error: history.error });
      }
      if (!allowAi(clientKey(req))) {
        return res.status(429).json({ error: 'Too many requests, please try again later' });
      }
      if (!(await underDailyCap(getFirestore(), 'aiRequest', AI_DAILY_CAP))) {
        return res.status(429).json({ error: 'The assistant is busy today, please use the contact form' });
      }

      // Call Claude AI handler
      const aiResponse = await callClaudeAI(userMessage, history.value);

      return res.status(200).json({
        success: true,
        response: aiResponse,
      });
    } catch (error) {
      console.error('AI Request Error:', error);
      return res.status(500).json({
        error: 'Failed to process AI request',
      });
    }
  });
});

/**
 * Firebase Function: Send Requirements Email
 * Endpoint: /api/send-requirements
 * Sends final project requirements to Solidev email
 */
exports.sendRequirements = functions.runWith({ ...publicRuntime, secrets: [AZURE_EMAIL_CONNECTION_STRING] }).https.onRequest((req, res) => {
  cors(req, res, async () => {
    // Only allow POST
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { requirementsSummary, conversationHistory, userEmail } = req.body || {};

      if (typeof requirementsSummary !== 'string' || !requirementsSummary.trim()) {
        return res.status(400).json({ error: 'requirementsSummary is required' });
      }
      if (requirementsSummary.length > LIMITS.summaryChars) {
        return res.status(400).json({ error: 'requirementsSummary is too long' });
      }
      const history = validHistory(conversationHistory);
      if (!history.ok) {
        return res.status(400).json({ error: history.error });
      }
      if (!allowRequirements(clientKey(req))) {
        return res.status(429).json({ error: 'Too many requests, please try again later' });
      }
      if (!(await underDailyCap(getFirestore(), 'sendRequirements', REQUIREMENTS_DAILY_CAP))) {
        return res.status(429).json({ error: 'Please try again tomorrow or use the contact form' });
      }

      // Send email: only to Solidev. The typed address is used as reply-to, never as a recipient
      // (before, this emailed any address with caller-written text from our domain).
      const emailResult = await sendRequirementsEmail({
        requirementsSummary,
        conversationHistory: history.value,
        userEmail: cleanEmail(userEmail),
      });

      return res.status(200).json({
        success: true,
        message: 'Requirements sent successfully',
        messageId: emailResult.messageId,
      });
    } catch (error) {
      console.error('Send Requirements Error:', error);
      return res.status(500).json({
        error: 'Failed to send requirements',
      });
    }
  });
});
