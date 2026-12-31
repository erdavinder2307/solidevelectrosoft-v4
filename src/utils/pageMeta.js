/**
 * Page metadata shared by the browser (useSEO) and the build (scripts/prerenderHead.js).
 *
 * The build writes these tags into the served HTML so crawlers that do not run JavaScript see them;
 * useSEO then updates the same tags in place. Keep this file free of browser and React imports,
 * and use file extensions in imports: Node loads it directly.
 */

import { generateCanonicalURL, generateTitle, pageSEO, siteConfig } from './seo.js';
import { LEGAL_PAGES as PROTECH_WORTH_PAGES } from '../data/protechWorthLegal.js';
import { LEGAL_PAGES as SOLIDTRACK_PAGES } from '../data/solidtrackLegal.js';

const oneLine = (text) => String(text || '').replace(/\s+/g, ' ').trim();

// Stored image fields sometimes hold a file name or a sentence instead of an address.
const firstImageUrl = (...candidates) =>
  candidates.find((value) => /^https?:\/\/\S+$/.test(String(value || '').trim()))?.trim();

/**
 * Path a product or portfolio page declares as its own. A stored canonical is used only when it is
 * on a route that exists (`/product/…`, `/portfolio/…`); anything else would point to a blank page.
 */
export const resolveCanonicalPath = (canonicalUrl, ownPath) => {
  if (!canonicalUrl) return ownPath;
  const route = ownPath.slice(0, ownPath.indexOf('/', 1) + 1);
  try {
    const { origin, pathname } = new URL(canonicalUrl, siteConfig.siteUrl);
    return origin === siteConfig.siteUrl && pathname.startsWith(route) ? pathname : ownPath;
  } catch {
    return ownPath;
  }
};

export const blogSEO = (blog) => ({
  title: blog.metaTitle || blog.title,
  description: blog.metaDescription || blog.excerpt || siteConfig.defaultDescription,
  canonical: `/blog/${blog.slug}`,
  ogImage: firstImageUrl(blog.coverImageUrl, blog.ogImage),
  ogType: 'article',
});

export const productSEO = (product) => ({
  title: product.metaTitle || product.title,
  description:
    product.metaDescription ||
    product.description ||
    `${product.title} - Custom software application by Solidev Electrosoft`,
  keywords: product.seoKeywords || undefined,
  canonical: resolveCanonicalPath(product.canonicalUrl, `/product/${product.slug || product.id}`),
  ogImage: firstImageUrl(product.ogImage, product.thumbnailUrl, product.logo),
  ogType: 'product',
  // Built-in details say less than the tags the build wrote from the stored product.
  isFallback: product.isBuiltIn,
});

/** `project.title` is the portfolio document's `projectName`. */
export const portfolioSEO = (project) => ({
  title: project.metaTitle || `${project.title} | Portfolio`,
  description:
    project.metaDescription ||
    project.description ||
    'View this software development project from Solidev Electrosoft',
  keywords: project.seoKeywords || undefined,
  canonical: resolveCanonicalPath(project.canonicalUrl, `/portfolio/${project.slug || project.id}`),
  ogImage: firstImageUrl(project.ogImage, project.thumbnailUrl, project.logo),
  ogType: 'article',
});

/**
 * Tags for a detail page whose content is not there (still loading, failed or not found).
 * `isFallback` lets useSEO keep the tags the build already wrote for that address.
 */
export const detailFallbackSEO = {
  blog: {
    title: 'Blog',
    description: siteConfig.defaultDescription,
    canonical: '/blog',
    ogType: 'article',
    isFallback: true,
  },
  product: {
    title: 'Product Details',
    description: 'Detailed view of a software product by Solidev Electrosoft.',
    canonical: '/products',
    ogType: 'product',
    isFallback: true,
  },
  portfolio: {
    title: 'Portfolio Project',
    description: 'View this software development project from Solidev Electrosoft',
    canonical: '/portfolio',
    ogType: 'article',
    isFallback: true,
  },
};

/** True when the page only has fallback tags and the head already describes this address. */
export const keepsCurrentTags = (config, currentCanonical, pathname) => {
  if (!config.isFallback || !currentCanonical) return false;
  const path = (url) => new URL(url, siteConfig.siteUrl).pathname.replace(/\/+$/, '');
  try {
    return path(currentCanonical) === path(pathname);
  } catch {
    return false;
  }
};

export const legalPageSEO = (base, page) => ({
  title: page.seoTitle,
  description: page.description,
  canonical: `${base}/${page.slug}`,
  ogType: 'article',
});

const legalRoutes = (base, pages) =>
  Object.fromEntries(Object.values(pages).map((page) => [`${base}/${page.slug}`, legalPageSEO(base, page)]));

/** Every fixed route in the sitemap. A new static route needs an entry here or the build stops. */
export const staticRouteSEO = {
  '/': pageSEO.home,
  '/about': pageSEO.about,
  '/services': pageSEO.services,
  '/services/web-development': pageSEO.servicesWebDev,
  '/services/mobile-app-development': pageSEO.servicesMobileApp,
  '/services/ai-solutions': pageSEO.servicesAI,
  '/services/mvp-development': pageSEO.servicesMVP,
  '/web-development': pageSEO.servicesWebDev,
  '/mobile-app-development': pageSEO.servicesMobileApp,
  '/ai-ml-solutions': pageSEO.servicesAI,
  '/startup-mvp': pageSEO.servicesMVP,
  '/flutter-app-rescue-audit': pageSEO.flutterAppRescueAudit,
  '/ai-employee': pageSEO.aiEmployee,
  '/products': pageSEO.products,
  '/portfolio': pageSEO.portfolio,
  '/blog': pageSEO.blog,
  '/contact': pageSEO.contact,
  '/faq': pageSEO.faq,
  '/decidemate/support': pageSEO.decidemateSupport,
  '/decidemate/privacy': pageSEO.decidematePrivacy,
  ...legalRoutes('/apps/protech-worth', PROTECH_WORTH_PAGES),
  ...legalRoutes('/solidtrack', SOLIDTRACK_PAGES),
};

/**
 * Turn a page's SEO config into the exact head tags.
 * @returns {{ title?: string, canonical: string, metas: { attr: 'name'|'property', key: string, content: string }[] }}
 */
export const buildHeadTags = (config = {}, pathname = '/') => {
  const { keywords, canonical, ogImage, ogType = 'website', robots = 'index, follow' } = config;
  const title = config.title ? generateTitle(oneLine(config.title)) : undefined;
  const description = oneLine(config.description);
  const canonicalURL = generateCanonicalURL(canonical || pathname);
  const image = ogImage || siteConfig.defaultOgImage;
  // Only the default image has a known size; page images leave the size tags out.
  const size = ogImage ? {} : siteConfig.defaultOgImageSize;

  const metas = [
    ['name', 'description', description],
    ['name', 'keywords', keywords],
    ['name', 'robots', robots],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:site_name', siteConfig.siteName],
    ['property', 'og:type', ogType],
    ['property', 'og:locale', 'en_US'],
    ['property', 'og:url', canonicalURL],
    ['property', 'og:image', image],
    ['property', 'og:image:width', size.width],
    ['property', 'og:image:height', size.height],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:site', siteConfig.twitterHandle],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ]
    .filter(([, , content]) => content)
    .map(([attr, key, content]) => ({ attr, key, content }));

  return { title, canonical: canonicalURL, metas };
};
