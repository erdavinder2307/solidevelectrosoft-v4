// Runs after `vite build`. Writes one HTML file per sitemap URL, each with that page's own title,
// description, canonical and share tags, so LinkedIn, WhatsApp and crawlers that do not run
// JavaScript see the right preview. Head tags only: the body is still rendered in the browser.
//
// dist/app-shell.html keeps the untouched page for every other route (/admin, /updates/<slug>, …);
// staticwebapp.config.json points its navigationFallback there, so those routes never carry the
// home page's canonical.
//
// Any failed Firestore read or page without metadata stops the build before a file is written:
// the deploy fails and the live site stays as it is.
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { initFirestoreAdmin, isPublicBlog, readCollection } from './lib/firestoreRead.js';
import {
  blogSEO,
  buildHeadTags,
  portfolioSEO,
  productSEO,
  staticRouteSEO,
} from '../src/utils/pageMeta.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHELL_FILE = 'app-shell.html';

const escapeHtml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const unescapeXml = (value) =>
  value
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

export function sitemapRoutes(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, loc]) => unescapeXml(loc).replace(/^https?:\/\/[^/]+/, '') || '/',
  );
}

function assertSafeRoute(route) {
  const segments = route.split('/').slice(1);
  if (route !== '/' && segments.some((s) => !s || s === '.' || s === '..' || /[\\?#]/.test(s))) {
    throw new Error(`Not a safe page path: ${route}`);
  }
}

/** Map every public route to its SEO config. */
export function routeConfigs({ blogs, products, portfolios }) {
  const routes = new Map(Object.entries(staticRouteSEO));
  blogs.forEach(({ data }) => {
    if (isPublicBlog(data)) routes.set(`/blog/${data.slug}`, blogSEO(data));
  });
  products.forEach(({ id, data }) => {
    routes.set(`/product/${data.slug || id}`, productSEO({ ...data, id }));
  });
  portfolios.forEach(({ id, data }) => {
    routes.set(`/portfolio/${data.slug || id}`, portfolioSEO({ ...data, id, title: data.projectName }));
  });
  return routes;
}

/** Replace the template's generic title and description with the page's full tag set. */
export function renderPage(template, config, route) {
  const { title, canonical, metas } = buildHeadTags(config, route);
  const has = (key) => metas.some((meta) => meta.key === key);
  if (!config.title || !has('description') || !has('og:image')) {
    throw new Error(`${route} has no title, description or share image`);
  }

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    ...metas.map(({ attr, key, content }) => `<meta ${attr}="${key}" content="${escapeHtml(content)}">`),
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
  ].join('\n    ');

  const titlePattern = /<title>[\s\S]*?<\/title>/g;
  const descriptionPattern = /\s*<meta name="description"[^>]*>/g;
  if (template.match(titlePattern)?.length !== 1 || template.match(descriptionPattern)?.length !== 1) {
    throw new Error('index.html must contain exactly one <title> and one description tag');
  }
  if (/rel="canonical"|property="og:|name="twitter:/.test(template)) {
    throw new Error('index.html already contains canonical or share tags; pages would get them twice');
  }
  return template.replace(descriptionPattern, '').replace(titlePattern, () => tags);
}

export function buildPages({ template, sitemapXml, content }) {
  const configs = routeConfigs(content);
  const listed = sitemapRoutes(sitemapXml);
  if (listed.length === 0) throw new Error('sitemap.xml lists no pages');
  // The sitemap can be the last good copy; a blog published since then still needs its page.
  const publicBlogs = [...configs.keys()].filter((route) => route.startsWith('/blog/'));
  const routes = [...new Set([...listed, ...publicBlogs])];
  routes.forEach(assertSafeRoute);
  const missing = routes.filter((route) => !configs.has(route));
  if (missing.length > 0) {
    throw new Error(`No title and description known for: ${missing.join(', ')}`);
  }
  return new Map(routes.map((route) => [route, renderPage(template, configs.get(route), route)]));
}

async function main() {
  const dist = path.join(projectRoot, 'dist');
  const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
  const sitemapXml = await fs.readFile(path.join(dist, 'sitemap.xml'), 'utf8');

  const db = await initFirestoreAdmin();
  const [blogs, products, portfolios] = await Promise.all(
    ['blogs', 'products', 'portfolios'].map((name) => readCollection(db, name)),
  );

  const pages = buildPages({ template, sitemapXml, content: { blogs, products, portfolios } });

  await fs.writeFile(path.join(dist, SHELL_FILE), template, 'utf8');
  for (const [route, html] of pages) {
    const file = path.join(dist, route, 'index.html');
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, html, 'utf8');
  }
  console.log(`[prerender] Wrote ${pages.size} pages with their own head tags.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`[prerender] Build stopped, nothing will be published: ${error.message}`);
    process.exit(1);
  });
}
