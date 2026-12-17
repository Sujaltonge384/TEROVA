// client/src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import { Plus_Jakarta_Sans, Playfair_Display } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/context/StoreContext';
import Drawers from '@/components/Drawers';
import ServiceWorkerRegister from '@/components/pwa/ServiceWorkerRegister';
import InstallPrompt from '@/components/pwa/InstallPrompt';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'] });
const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  weight: ['400', '500', '600'],
  variable: '--font-playfair',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://verdant-hide.vercel.app';
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'TEROVA — Luxury · Conscious · Timeless',
    template: '%s | TEROVA',
  },
  description:
    'Architectural plant-based bio-leather bags, travel trunks & wallets crafted from Nopal Cactus, Apple Skin, Piñatex & Cork with full component transparency.',
  keywords: [
    'TEROVA',
    'plant-based leather bags India',
    'cactus leather backpack',
    'vegan luxury bags',
    'apple skin leather',
    'Piñatex travel bag',
    'cruelty-free leather goods',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE_URL,
    siteName: 'TEROVA Atelier',
    title: 'TEROVA — Luxury · Conscious · Timeless',
    description:
      'Plant-based botanical bio-leather carry goods crafted to outlast—with zero animal hide and zero greenwashing.',
    images: [
      {
        url: '/images/terova-icon.png',
        width: 512,
        height: 512,
        alt: 'TEROVA Atelier',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TEROVA — Luxury · Conscious · Timeless',
    description: 'Plant-based botanical bio-leather bags & carry goods.',
    images: ['/images/terova-icon.png'],
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'TEROVA',
  },
};

export const viewport: Viewport = {
  themeColor: '#132617',
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'TEROVA Atelier',
  url: SITE_URL,
  logo: `${SITE_URL}/images/terova-icon.png`,
  description:
    'Plant-based alternative leather D2C brand and audited multi-vendor marketplace.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={playfair.variable}>
      <body className={jakarta.className}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />

        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${GA_ID}');`}
            </Script>
          </>
        )}

        <StoreProvider>
          {children}
          <Drawers />
          <InstallPrompt />
          <ServiceWorkerRegister />
        </StoreProvider>
      </body>
    </html>
  );
}