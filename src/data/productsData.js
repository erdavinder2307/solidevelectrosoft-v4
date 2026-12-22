/**
 * Products Data (fallback)
 * Shown on the home page only when the Firestore `products` collection cannot be loaded.
 * Keep it in line with the active products in the admin, in display order (title, short description, category,
 * featured, links): the home page counts category and featured, and shows the first six.
 * No icons or screenshots here: the cards show their built-in placeholder instead of broken images.
 */

const productsData = [
  {
    id: 'solidev-store',
    slug: 'solidev-store',
    name: 'Solidev Store',
    description: 'An independent app marketplace that makes discovering and installing apps simple, transparent and reliable.',
    category: 'Web & Mobile',
    platform: ['Web', 'Mobile'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: 'https://www.solidev.store/',
      appStoreUrl: null,
      playStoreUrl: null,
    },
    color: '#3b82f6',
    featured: false,
  },
  {
    id: 'adopals',
    slug: 'adopals-pet-adoption-platform',
    name: 'Adopals – Pet Adoption & Relocation Platform',
    description: 'A pet adoption platform that connects caring pet parents with pets that need a loving home.',
    category: 'Web Development',
    platform: ['Web'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: 'https://adopals.com/',
      appStoreUrl: null,
      playStoreUrl: null,
    },
    color: '#f59e0b',
    featured: false,
  },
  {
    id: 'solidtrack',
    slug: 'solid-track-app',
    name: 'SolidTrack',
    description: 'Log your lifts, scan your food, get an AI coach. A workout tracker for people who lift.',
    category: 'Mobile App',
    platform: ['Mobile'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: null,
      appStoreUrl: 'https://apps.apple.com/app/solid-track-app/id6751640011',
      playStoreUrl: null,
    },
    color: '#ef4444',
    featured: true,
  },
  {
    id: 'mindset-fuel',
    slug: 'mindset-fuel',
    name: 'Mindset Fuel',
    description: 'An AI-powered motivation app that builds confidence, focus and resilience with personalised quotes and wallpapers.',
    category: 'Mobile App',
    platform: ['Mobile'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: null,
      appStoreUrl: 'https://apps.apple.com/app/mindset-fuel/id6757799330',
      playStoreUrl: null,
    },
    color: '#ec4899',
    featured: true,
  },
  {
    id: 'solidev-books',
    slug: 'solidev-books',
    name: 'Solidev Books',
    description: 'A workflow-driven financial operating system that helps businesses run their finances through connected workflows.',
    category: 'Web & Mobile',
    platform: ['Web'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: 'https://www.solidevbooks.com/',
      appStoreUrl: null,
      playStoreUrl: null,
    },
    color: '#3b82f6',
    featured: false,
  },
  {
    id: 'decidemate-pro',
    slug: 'decidemate-pro',
    name: 'Decidemate Pro',
    description: "Can't decide what to eat, watch or do? Make a list, spin the dial, and get an answer in seconds.",
    category: 'Mobile App',
    platform: ['Mobile'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: null,
      appStoreUrl: 'https://apps.apple.com/app/decidemate-pro/id6738579894',
      playStoreUrl: null,
    },
    color: '#06b6d4',
    featured: true,
  },
  {
    id: 'solidcare',
    slug: 'solidcare',
    name: 'Solidcare: Clinic Operations Platform',
    description: 'Run your clinic on one web app: patient registry, appointments and queue, doctor notes, e-prescriptions and GST billing.',
    category: 'Web App',
    platform: ['Web'],
    status: 'LIVE',
    screenshots: [],
    links: {
      websiteUrl: 'https://solidcare.org/',
      appStoreUrl: null,
      playStoreUrl: null,
    },
    color: '#10b981',
    featured: true,
  },
];

// Helper functions
export const getProductById = (id) => productsData.find(p => p.id === id);
export const getLiveProducts = () => productsData.filter(p => p.status === 'LIVE');
export const getInProgressProducts = () => productsData.filter(p => p.status === 'IN PROGRESS');
export const getFeaturedProducts = () => productsData.filter(p => p.featured);
export const getProductsByPlatform = (platform) => productsData.filter(p => p.platform.includes(platform));

export default productsData;
