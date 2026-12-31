/**
 * Loads products, using the built-in list when the database fails or returns nothing.
 * Keep this file free of browser and React imports, and use file extensions: Node tests load it directly.
 */
import productsData from './productsData.js';

/** The built-in list uses the card's field names; the details page reads the database's. */
const toDetails = (item) => ({
  ...item,
  isBuiltIn: true,
  title: item.name,
  status: item.status === 'LIVE' ? 'active' : item.status,
  webAppUrl: item.links.websiteUrl,
  iosAppUrl: item.links.appStoreUrl,
  androidAppUrl: item.links.playStoreUrl,
});

export const loadProducts = async (load) => {
  try {
    const products = await load();
    return products.length > 0 ? products : productsData;
  } catch (error) {
    console.warn('Could not load products, showing the built-in list:', error);
    return productsData;
  }
};

/** `load` resolves to the stored product, or null when there is none. */
export const loadProduct = async (idOrSlug, load) => {
  const item = productsData.find((p) => p.id === idOrSlug || p.slug === idOrSlug);
  try {
    return (await load()) || (item ? toDetails(item) : null);
  } catch (error) {
    if (!item) throw error;
    console.warn('Could not load the product, showing the built-in details:', error);
    return toDetails(item);
  }
};
