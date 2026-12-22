/** Page path of a feed item, used by the feed card and its Share dialog. */
export function getFeedItemPath({ type, source, slug, relatedProductSlug, relatedProductId }) {
  if (type === 'blog_article' || source === 'blog') return `/blog/${slug}`;
  if (type === 'product_update' || type === 'feature_release') {
    const product = relatedProductSlug || relatedProductId;
    if (product) return `/product/${product}`;
  }
  return `/updates/${slug}`;
}
