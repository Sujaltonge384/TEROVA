// client/src/app/sitemap.ts
import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://verdant-hide.vercel.app';
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    '',
    '/collection',
    '/know-leathers',
    '/our-story',
    '/about',
    '/blog',
    '/careers',
    '/partners',
    '/testimonials',
    '/reviews',
    '/faqs',
    '/contact',
    '/shipping-returns',
    '/privacy-terms',
    '/search',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/collection' ? ('daily' as const) : ('weekly' as const),
    priority: route === '' ? 1.0 : route === '/collection' ? 0.9 : 0.7,
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  let articleRoutes: MetadataRoute.Sitemap = [];

  try {
    const [prodRes, artRes] = await Promise.all([
      fetch(`${API_BASE}/products`, { next: { revalidate: 3600 } }).then((r) =>
        r.ok ? r.json() : null
      ),
      fetch(`${API_BASE}/cms/articles`, { next: { revalidate: 3600 } }).then((r) =>
        r.ok ? r.json() : null
      ),
    ]);

    if (prodRes?.products) {
      productRoutes = prodRes.products
        .filter((p: any) => p.slug)
        .map((p: any) => ({
          url: `${SITE_URL}/product/${p.slug}`,
          lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
        }));
    }

    if (artRes?.articles) {
      articleRoutes = artRes.articles
        .filter((a: any) => a.slug)
        .map((a: any) => ({
          url: `${SITE_URL}/blog/${a.slug}`,
          lastModified: a.updatedAt ? new Date(a.updatedAt) : new Date(),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        }));
    }
  } catch {
    // Safe fallback if API is unreachable during build
  }

  return [...staticRoutes, ...productRoutes, ...articleRoutes];
}