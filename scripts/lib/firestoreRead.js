// Build-time reads of the public site content, shared by generateSitemap.js and prerenderHead.js.
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { initializeApp, cert, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const FIREBASE_PROJECT_ID =
  process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'solidev-electrosoft';
const FIREBASE_API_KEY = process.env.VITE_FIREBASE_API_KEY || '';

/** A blog the site shows to visitors: published, not deleted, and its publish date has passed. */
export function isPublicBlog(data) {
  if (data.status !== 'Published' || data.isDeleted === true || !data.slug) return false;
  const publishMs = data.publishDate?.seconds
    ? data.publishDate.seconds * 1000
    : new Date(data.publishDate || 0).getTime();
  return Boolean(publishMs) && publishMs <= Date.now();
}

export async function initFirestoreAdmin() {
  if (getApps().length > 0) {
    return getFirestore();
  }

  const explicitPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const defaultServiceAccountPath = path.join(projectRoot, 'solidev-electrosoft-firebase-adminsdk-fbsvc-77d1ebcbc5.json');

  try {
    if (explicitPath && existsSync(explicitPath)) {
      const raw = await fs.readFile(explicitPath, 'utf8');
      const serviceAccount = JSON.parse(raw);
      initializeApp({ credential: cert(serviceAccount) });
      return getFirestore();
    }

    if (existsSync(defaultServiceAccountPath)) {
      const raw = await fs.readFile(defaultServiceAccountPath, 'utf8');
      const serviceAccount = JSON.parse(raw);
      initializeApp({ credential: cert(serviceAccount) });
      return getFirestore();
    }

    // Supports CI environments with GOOGLE_APPLICATION_CREDENTIALS or workload identity.
    initializeApp({ credential: applicationDefault(), projectId: FIREBASE_PROJECT_ID });
    return getFirestore();
  } catch (error) {
    console.warn('[firestore] Firestore admin initialization failed; using the public REST read.');
    console.warn(`[firestore] ${error.message}`);
    return null;
  }
}

// Turn a Firestore REST value ({stringValue: ...}, {timestampValue: ...}, ...) into a plain JS value.
function fromRestValue(value) {
  if (!value || typeof value !== 'object') return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('booleanValue' in value) return value.booleanValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('doubleValue' in value) return value.doubleValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values || []).map(fromRestValue);
  if ('mapValue' in value) {
    const out = {};
    Object.entries(value.mapValue.fields || {}).forEach(([k, v]) => {
      out[k] = fromRestValue(v);
    });
    return out;
  }
  return undefined;
}

const REST_ATTEMPTS = 3;

async function fetchJson(url, name) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (error) {
      if (attempt === REST_ATTEMPTS) throw new Error(`REST ${name} read failed: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}

// Public read through the Firestore REST API. blogs, products and portfolios are
// `allow read: if true` in firestore.rules, so the build needs no admin credentials.
async function readCollectionRest(name) {
  if (typeof fetch !== 'function') throw new Error('fetch is not available in this Node version');
  const docs = [];
  let pageToken = '';
  do {
    const params = new URLSearchParams({ pageSize: '300' });
    if (pageToken) params.set('pageToken', pageToken);
    if (FIREBASE_API_KEY) params.set('key', FIREBASE_API_KEY);
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/${name}?${params}`;
    const body = await fetchJson(url, name);
    (body.documents || []).forEach((doc) => {
      const data = {};
      Object.entries(doc.fields || {}).forEach(([k, v]) => {
        data[k] = fromRestValue(v);
      });
      docs.push({ id: doc.name.split('/').pop(), data });
    });
    pageToken = body.nextPageToken || '';
  } while (pageToken);
  // These collections are never empty; an empty answer is a failed read, not "no pages".
  if (docs.length === 0) throw new Error(`REST ${name} read returned no documents`);
  return docs;
}

// Read a whole collection: admin SDK when it works, else the public REST API.
// Throws only when both fail, so callers can refuse to publish incomplete output.
export async function readCollection(db, name) {
  if (db) {
    try {
      const snap = await db.collection(name).get();
      const docs = [];
      snap.forEach((doc) => docs.push({ id: doc.id, data: doc.data() }));
      // Default credentials can belong to another project, where the collection is simply empty.
      if (docs.length === 0) throw new Error('no documents');
      return docs;
    } catch (error) {
      console.warn(`[firestore] admin read of ${name} failed (${error.message}); using public REST read.`);
    }
  }
  return readCollectionRest(name);
}
