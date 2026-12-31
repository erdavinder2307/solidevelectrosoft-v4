import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { detailFallbackSEO, keepsCurrentTags } from '../src/utils/pageMeta.js';
import { buildPages, renderPage } from './prerenderHead.js';

const template = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const xml = (...routes) => routes.map((r) => `<loc>https://www.solidevelectrosoft.com${r}</loc>`).join('\n');
const count = (html, pattern) => (html.match(pattern) || []).length;
const cover = 'https://example.com/cover.jpg?alt=media&token=1';

const content = {
  blogs: [
    {
      id: 'b1',
      data: {
        slug: 'first',
        status: 'Published',
        publishDate: '2026-01-01T00:00:00Z',
        title: 'Costs "$&" <less>',
        metaDescription: 'Line one\nline two',
        ogImage: 'cover-file-name.jpg',
        coverImageUrl: cover,
      },
    },
    { id: 'b2', data: { slug: 'later', status: 'Published', publishDate: '2999-01-01T00:00:00Z', title: 'Later' } },
  ],
  products: [
    {
      id: 'books',
      data: {
        slug: 'solidev-books',
        title: 'Solidev Books',
        description: 'Books',
        canonicalUrl: 'https://www.solidevelectrosoft.com/products/solidev-books',
        logo: cover,
      },
    },
  ],
  portfolios: [{ id: 'P1', data: { projectName: 'Core360' } }],
};

test('every page gets one of each tag with its own values', () => {
  const pages = buildPages({
    template,
    sitemapXml: xml('/', '/blog/first', '/product/solidev-books', '/portfolio/P1', '/web-development'),
    content,
  });
  assert.equal(pages.size, 5);
  for (const html of pages.values()) {
    for (const tag of [/<title>/g, /name="description"/g, /rel="canonical"/g, /property="og:title"/g, /property="og:image"/g, /name="twitter:image"/g]) {
      assert.equal(count(html, tag), 1, String(tag));
    }
    assert.match(html, /<div id="root"><\/div>/);
  }
  assert.match(pages.get('/web-development'), /rel="canonical" href="https:\/\/www\.solidevelectrosoft\.com\/services\/web-development"/);
});

test('blog text is escaped and the cover is used when ogImage is not an address', () => {
  const html = buildPages({ template, sitemapXml: xml('/blog/first'), content }).get('/blog/first');
  assert.ok(html.includes('<title>Costs &quot;$&amp;&quot; &lt;less&gt; | Solidev Electrosoft</title>'));
  assert.ok(html.includes('name="description" content="Line one line two"'));
  assert.ok(html.includes(`property="og:image" content="${cover.replace('&', '&amp;')}"`));
});

test('a stored canonical on a route that does not exist is ignored', () => {
  const html = buildPages({ template, sitemapXml: xml('/product/solidev-books'), content }).get('/product/solidev-books');
  assert.ok(html.includes('href="https://www.solidevelectrosoft.com/product/solidev-books"'));
  assert.ok(!html.includes('/products/solidev-books'));
});

test('the build stops instead of writing a page without metadata', () => {
  assert.throws(() => buildPages({ template, sitemapXml: xml('/blog/unknown'), content }), /blog\/unknown/);
  assert.throws(() => buildPages({ template, sitemapXml: xml('/blog/later'), content }), /blog\/later/);
  assert.throws(() => buildPages({ template, sitemapXml: '', content }), /no pages/);
  assert.throws(() => renderPage(template, { description: 'x' }, '/x'), /no title/);
});

test('unsafe sitemap paths are refused', () => {
  const blogs = [{ id: 'x', data: { ...content.blogs[0].data, slug: '../../etc' } }];
  assert.throws(() => buildPages({ template, sitemapXml: xml('/'), content: { ...content, blogs } }), /safe page path/);
});

test('a public blog missing from the sitemap still gets its page', () => {
  const pages = buildPages({ template, sitemapXml: xml('/'), content });
  assert.deepEqual([...pages.keys()], ['/', '/blog/first']);
});

test('a detail page without content keeps the tags served for its own address', () => {
  const pages = buildPages({
    template,
    sitemapXml: xml('/blog/first', '/product/solidev-books', '/portfolio/P1'),
    content,
  });
  const canonicalOf = (route) => pages.get(route).match(/rel="canonical" href="([^"]+)"/)[1];

  for (const [kind, route, list] of [
    ['blog', '/blog/first', '/blog'],
    ['product', '/product/solidev-books', '/products'],
    ['portfolio', '/portfolio/P1', '/portfolio'],
  ]) {
    const fallback = detailFallbackSEO[kind];
    assert.equal(keepsCurrentTags(fallback, canonicalOf(route), route), true, route);
    assert.equal(keepsCurrentTags(fallback, canonicalOf(route), `${route}/`), true, `${route}/`);
    // Arriving from the list page or another detail page: the old page's tags must not stay.
    assert.equal(keepsCurrentTags(fallback, `https://www.solidevelectrosoft.com${list}`, route), false);
    assert.equal(keepsCurrentTags(fallback, canonicalOf(route), `${route}-other`), false);
    // Real content always updates the tags.
    assert.equal(keepsCurrentTags({ title: 'Loaded' }, canonicalOf(route), route), false);
  }
  assert.equal(keepsCurrentTags(detailFallbackSEO.blog, undefined, '/blog/first'), false);
});
