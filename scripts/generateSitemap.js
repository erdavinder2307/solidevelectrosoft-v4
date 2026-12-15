import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { initializeApp, cert, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const outputPath = path.join(projectRoot, 'public', 'sitemap.xml');

const BASE_URL = process.env.SITE_URL || 'https://www.solidevelectrosoft.com';
const TODAY = new Date().toISOString().split('T')[0];

const STATIC_ROUTES = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  { loc: '/about', changefreq: 'monthly', priority: '0.8' },
  { loc: '/services', changefreq: 'monthly', priority: '0.9' },
  { loc: '/ai-employee', changefreq: 'monthly', priority: '0.9' },
  { loc: '/decidemate/support', changefreq: 'yearly', priority: '0.3' },
  { loc: '/decidemate/privacy', changefreq: 'yearly', priority: '0.3' },
  { loc: '/services/web-development', changefreq: 'monthly', priority: '0.8' },
  { loc: '/services/mobile-app-development', changefreq: 'monthly', priority: '0.8' },
  { loc: '/services/ai-solutions', changefreq: 'monthly', priority: '0.8' },
  { loc: '/services/mvp-development', changefreq: 'monthly', priority: '0.8' },
  { loc: '/flutter-app-rescue-audit', changefreq: 'monthly', priority: '0.8' },
  { loc: '/web-development', changefreq: 'monthly', priority: '0.7' },
  { loc: '/mobile-app-development', changefreq: 'monthly', priority: '0.7' },
  { loc: '/ai-ml-solutions', changefreq: 'monthly', priority: '0.7' },
  { loc: '/startup-mvp', changefreq: 'monthly', priority: '0.7' },
  { loc: '/products', changefreq: 'weekly', priority: '0.8' },
  { loc: '/portfolio', changefreq: 'weekly', priority: '0.8' },
  { loc: '/blog', changefreq: 'weekly', priority: '0.8' },
  { loc: '/contact', changefreq: 'monthly', priority: '0.7' },
  { loc: '/faq', changefreq: 'monthly', priority: '0.6' },
  { loc: '/apps/protech-worth/privacy', changefreq: 'yearly', priority: '0.3' },
  { loc: '/apps/protech-worth/terms', changefreq: 'yearly', priority: '0.3' },
  { loc: '/apps/protech-worth/support', changefreq: 'yearly', priority: '0.4' },
  { loc: '/solidtrack/privacy', changefreq: 'yearly', priority: '0.3' },
  { loc: '/solidtrack/terms', changefreq: 'yearly', priority: '0.3' },
  { loc: '/solidtrack/support', changefreq: 'yearly', priority: '0.4' },
];

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizePath(routePath) {
  if (!routePath || routePath === '/') return '/';
  return routePath.startsWith('/') ? routePath : `/${routePath}`;
}

function toIsoDate(value) {
  if (!value) return TODAY;

  if (typeof value.toDate === 'function') {
    return value.toDate().toISOString().split('T')[0];
  }

  if (value.seconds) {
    return new Date(value.seconds * 1000).toISOString().split('T')[0];
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return TODAY;
  return parsed.toISOString().split('T')[0];
}

async function initFirestoreAdmin() {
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
    initializeApp({ credential: applicationDefault() });
    return getFirestore();
  } catch (error) {
    console.warn('[sitemap] Firestore admin initialization failed; using the public REST read.');
    console.warn(`[sitemap] ${error.message}`);
    return null;
  }
}

const FIREBASE_PROJECT_ID =
  process.env.VITE_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'solidev-electrosoft';
const FIREBASE_API_KEY = process.env.VITE_FIREBASE_API_KEY || '';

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
    const res = await fetch(url);
    if (!res.ok) throw new Error(`REST ${name} read failed: HTTP ${res.status}`);
    const body = await res.json();
    (body.documents || []).forEach((doc) => {
      const data = {};
      Object.entries(doc.fields || {}).forEach(([k, v]) => {
        data[k] = fromRestValue(v);
      });
      docs.push({ id: doc.name.split('/').pop(), data });
    });
    pageToken = body.nextPageToken || '';
  } while (pageToken);
  return docs;
}

// Read a whole collection: admin SDK when it works, else the public REST API.
// Throws only when both fail, so the caller can refuse to write an incomplete sitemap.
async function readCollection(db, name) {
  if (db) {
    try {
      const snap = await db.collection(name).get();
      const docs = [];
      snap.forEach((doc) => docs.push({ id: doc.id, data: doc.data() }));
      return docs;
    } catch (error) {
      console.warn(`[sitemap] admin read of ${name} failed (${error.message}); using public REST read.`);
    }
  }
  return readCollectionRest(name);
}

async function getDynamicUrls(db) {
  const dynamic = [];
  const failed = [];
  const now = Date.now();

  try {
    const blogs = await readCollection(db, 'blogs');
    blogs.forEach(({ data }) => {
      if (data.status !== 'Published' || data.isDeleted === true || !data.slug) return;
      const publishMs = data.publishDate?.seconds ? data.publishDate.seconds * 1000 : new Date(data.publishDate || 0).getTime();
      if (!publishMs || publishMs > now) return;
      dynamic.push({
        loc: `/blog/${data.slug}`,
        lastmod: toIsoDate(data.updatedAt || data.publishDate),
        changefreq: 'monthly',
        priority: '0.7',
      });
    });
  } catch (error) {
    failed.push('blogs');
    console.warn(`[sitemap] blogs fetch failed: ${error.message}`);
  }

  try {
    const products = await readCollection(db, 'products');
    products.forEach(({ id, data }) => {
      if (data.status === 'archived') return;
      dynamic.push({
        loc: `/product/${data.slug || id}`,
        lastmod: toIsoDate(data.updatedAt || data.createdAt),
        changefreq: 'monthly',
        priority: '0.6',
      });
    });
  } catch (error) {
    failed.push('products');
    console.warn(`[sitemap] products fetch failed: ${error.message}`);
  }

  try {
    const portfolios = await readCollection(db, 'portfolios');
    portfolios.forEach(({ id, data }) => {
      const status = String(data.status || '').toLowerCase();
      if (status && !['completed', 'in progress', 'in-progress'].includes(status)) return;
      dynamic.push({
        loc: `/portfolio/${data.slug || id}`,
        lastmod: toIsoDate(data.updatedAt || data.createdAt),
        changefreq: 'monthly',
        priority: '0.6',
      });
    });
  } catch (error) {
    failed.push('portfolios');
    console.warn(`[sitemap] portfolios fetch failed: ${error.message}`);
  }

  return { dynamic, failed };
}

function buildXml(urls) {
  const unique = new Map();
  urls.forEach((entry) => {
    const route = normalizePath(entry.loc);
    unique.set(route, {
      loc: route,
      lastmod: entry.lastmod || TODAY,
      changefreq: entry.changefreq || 'monthly',
      priority: entry.priority || '0.6',
    });
  });

  const entries = [...unique.values()]
    .sort((a, b) => a.loc.localeCompare(b.loc))
    .map((entry) => {
      return [
        '  <url>',
        `    <loc>${xmlEscape(`${BASE_URL}${entry.loc}`)}</loc>`,
        `    <lastmod>${xmlEscape(entry.lastmod)}</lastmod>`,
        `    <changefreq>${xmlEscape(entry.changefreq)}</changefreq>`,
        `    <priority>${xmlEscape(entry.priority)}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"',
    '        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9',
    '        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    '',
    entries,
    '',
    '</urlset>',
    '',
  ].join('\n');
}

async function main() {
  const staticEntries = STATIC_ROUTES.map((route) => ({
    ...route,
    lastmod: TODAY,
  }));

  const db = await initFirestoreAdmin();
  const { dynamic: dynamicEntries, failed } = await getDynamicUrls(db);

  if (failed.length > 0 && existsSync(outputPath)) {
    // A partial sitemap would drop real pages from search engines; keep the last good one.
    console.warn(`[sitemap] Could not read ${failed.join(', ')}; keeping the existing ${outputPath} unchanged.`);
    return;
  }

  const xml = buildXml([...staticEntries, ...dynamicEntries]);
  await fs.writeFile(outputPath, xml, 'utf8');
  console.log(`[sitemap] Generated ${outputPath} with ${staticEntries.length + dynamicEntries.length} entries.`);
}

main().catch((error) => {
  console.error('[sitemap] generation failed:', error);
  process.exitCode = 0;
});
