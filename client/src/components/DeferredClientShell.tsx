// client/src/components/DeferredClientShell.tsx
'use client';

import dynamic from 'next/dynamic';

const Drawers = dynamic(() => import('@/components/Drawers'), { ssr: false });
const InstallPrompt = dynamic(() => import('@/components/pwa/InstallPrompt'), { ssr: false });
const ServiceWorkerRegister = dynamic(
  () => import('@/components/pwa/ServiceWorkerRegister'),
  { ssr: false }
);

export default function DeferredClientShell() {
  return (
    <>
      <Drawers />
      <InstallPrompt />
      <ServiceWorkerRegister />
    </>
  );
}