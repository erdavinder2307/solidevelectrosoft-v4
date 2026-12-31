/**
 * useSEO Hook
 * Custom hook for managing SEO metadata in React
 * 
 * Uses vanilla DOM manipulation since react-helmet-async is not installed
 * This is production-ready and works well with React SPAs
 */

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildHeadTags, keepsCurrentTags } from '../utils/pageMeta';

/**
 * Set document title
 */
const setTitle = (title) => {
  document.title = title;
};

/**
 * Set or update a meta tag
 */
const setMetaTag = (name, content, isProperty = false) => {
  if (!content) return;
  
  const attribute = isProperty ? 'property' : 'name';
  let meta = document.querySelector(`meta[${attribute}="${name}"]`);
  
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, name);
    document.head.appendChild(meta);
  }
  
  meta.setAttribute('content', content);
};

/**
 * Set canonical URL
 */
const setCanonical = (url) => {
  let canonical = document.querySelector('link[rel="canonical"]');
  
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  
  canonical.setAttribute('href', url);
};

/**
 * Inject structured data (JSON-LD)
 */
const injectStructuredData = (schemas) => {
  // Remove existing structured data scripts
  const existingScripts = document.querySelectorAll('script[type="application/ld+json"]');
  existingScripts.forEach(script => script.remove());
  
  // Add new schemas
  schemas.forEach((schema, index) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema, null, 0);
    script.setAttribute('data-schema-index', index);
    document.head.appendChild(script);
  });
};

/**
 * Main useSEO Hook
 * 
 * @param {Object} config - SEO configuration
 * @param {string} config.title - Page title
 * @param {string} config.description - Meta description
 * @param {string} config.keywords - Meta keywords (optional, mostly deprecated)
 * @param {string} config.canonical - Canonical URL path
 * @param {string} config.ogImage - Open Graph image URL
 * @param {string} config.ogType - Open Graph type (website, article, etc.)
 * @param {Array} config.schemas - Array of JSON-LD schemas
 * @param {string} config.robots - Robots directive (default: 'index, follow')
 * @param {boolean} config.isFallback - Page content is missing or built in; keep the tags already served for this address
 */
export const useSEO = (config = {}) => {
  const location = useLocation();
  // Pages pass a new config object on every render, so compare by content: re-running on each
  // keystroke in a page form used to scroll the page back to the top.
  const configKey = JSON.stringify(config);

  // Scroll to top only when the route changes (good UX for SPA).
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    // The build does not write structured data, so add it even when the served tags stay.
    const { schemas = [] } = config;
    if (schemas && schemas.length > 0) {
      injectStructuredData(schemas);
    }

    const currentCanonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
    if (keepsCurrentTags(config, currentCanonical, location.pathname)) return;

    const { title, canonical, metas } = buildHeadTags(config, location.pathname);

    if (title) {
      setTitle(title);
    }
    setCanonical(canonical);
    // A page image has no size tags; drop the ones a previous page with the default image left behind.
    if (!metas.some(({ key }) => key === 'og:image:width')) {
      document.head.querySelectorAll('meta[property^="og:image:"]').forEach((meta) => meta.remove());
    }
    metas.forEach(({ attr, key, content }) => setMetaTag(key, content, attr === 'property'));
  }, [configKey, location.pathname]);
};

/**
 * Simplified useSEO for quick page setup
 * Just pass title and description
 */
export const usePageSEO = (title, description, canonical) => {
  return useSEO({
    title,
    description,
    canonical,
  });
};

export default useSEO;
