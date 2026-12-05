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
  title: 'Verdant Hide — Plant-Based Leather Carry',
  description: 'Botanical cactus, apple, and pineapple bio-leather bags & accessories.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Verdant Hide',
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