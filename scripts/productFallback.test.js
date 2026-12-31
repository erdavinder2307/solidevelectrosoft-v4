import assert from 'node:assert/strict';
import test from 'node:test';
import productsData from '../src/data/productsData.js';
import { loadProduct, loadProducts } from '../src/data/productFallback.js';
import { keepsCurrentTags, productSEO } from '../src/utils/pageMeta.js';
import { generateSoftwareApplicationSchema } from '../src/utils/structuredData.js';

const fails = async () => {
  throw new Error('database unreachable');
};

test('the list uses the built-in products when the database fails or returns nothing', async () => {
  assert.equal(await loadProducts(fails), productsData);
  assert.equal(await loadProducts(async () => []), productsData);
});

test('the list is exactly what the database returned when it works', async () => {
  const stored = [{ id: 'a', title: 'A' }];
  assert.equal(await loadProducts(async () => stored), stored);
});

test('every built-in card link opens details when the database fails or has no record', async () => {
  for (const item of productsData) {
    for (const load of [fails, async () => null]) {
      const product = await loadProduct(item.slug || item.id, load);
      assert.equal(product.title, item.name);
      assert.equal(product.slug, item.slug);
      assert.equal(product.status, 'active');
      assert.equal(product.webAppUrl, item.links.websiteUrl);
      assert.equal(product.iosAppUrl, item.links.appStoreUrl);
    }
  }
});

test('a stored product wins over the built-in one', async () => {
  const stored = { id: 'solidcare', title: 'Stored' };
  assert.equal(await loadProduct('solidcare', async () => stored), stored);
});

test('built-in details keep the tags served for their own address, stored ones replace them', async () => {
  for (const item of productsData) {
    const route = `/product/${item.slug}`;
    const served = `https://www.solidevelectrosoft.com${route}`;
    const builtIn = productSEO(await loadProduct(item.slug, fails));
    assert.equal(keepsCurrentTags(builtIn, served, route), true, route);
    // Arriving from the list: the list's tags must not stay, so the built-in ones are used.
    assert.equal(keepsCurrentTags(builtIn, 'https://www.solidevelectrosoft.com/products', route), false, route);
    assert.equal(builtIn.canonical, route);

    const stored = productSEO({ id: item.id, slug: item.slug, title: item.name });
    assert.equal(keepsCurrentTags(stored, served, route), false, route);
  }
});

test('an unknown product is not found, and a failed load of it is still an error', async () => {
  assert.equal(await loadProduct('nope', async () => null), null);
  await assert.rejects(loadProduct('nope', fails), /unreachable/);
});

test('structured data names only platforms the product has', () => {
  const os = (product) => generateSoftwareApplicationSchema({ title: 'P', ...product }).operatingSystem;
  assert.equal(os({ platforms: ['Web'], iosAppUrl: 'https://example.com' }), 'Web');
  assert.equal(os({ webAppUrl: 'https://example.com' }), 'Web');
  assert.equal(os({ webAppUrl: 'https://example.com', iosAppUrl: 'https://example.com', directApkUrl: 'https://example.com' }), 'Web, iOS, Android');
  assert.equal(os({ platforms: [] }), undefined);
});
