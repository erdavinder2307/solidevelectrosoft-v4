const { defineSecret } = require('firebase-functions/params');

/**
 * Secrets of the website functions, kept in Google Secret Manager.
 * Set a value with: firebase functions:secrets:set <NAME>
 * A function can only read a secret that is listed in its runWith({ secrets }).
 */
const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');
const AZURE_EMAIL_CONNECTION_STRING = defineSecret('AZURE_EMAIL_CONNECTION_STRING');

module.exports = { ANTHROPIC_API_KEY, AZURE_EMAIL_CONNECTION_STRING };
