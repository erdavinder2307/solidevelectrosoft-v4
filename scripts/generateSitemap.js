import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { initFirestoreAdmin, isPublicBlog, readCollection } from './lib/firestoreRead.js';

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

async function getDynamicUrls(db) {
  const dynamic = [];
  const failed = [];

  try {
    const blogs = await readCollection(db, 'blogs');
    blogs.forEach(({ data }) => {
      if (!isPublicBlog(data)) return;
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
