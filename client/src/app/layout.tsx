// client/src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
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

export const metadata: Metadata = {
  title: 'TEROVA — Luxury · Conscious · Timeless',
  description: 'Plant-based botanical bio-leather bags & accessories.',
  manifest: '/manifest.webmanifest',
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'TEROVA',
  },
};

export const viewport: Viewport = {
  themeColor: '#16171A',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={playfair.variable}>
      <body className={jakarta.className}>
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