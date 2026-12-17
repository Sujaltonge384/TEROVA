// client/src/app/manifest.ts
import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'TEROVA — Luxury · Conscious · Timeless',
    short_name: 'TEROVA',
    description: 'Cruelty-free botanical leather bags & everyday carry accessories.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#EAE3D6',
    theme_color: '#182918',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}