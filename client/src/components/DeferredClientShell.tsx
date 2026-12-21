// client/src/components/DeferredClientShell.tsx
'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useStore } from '@/context/StoreContext';

const Drawers = dynamic(() => import('@/components/Drawers'), { ssr: false });
const InstallPrompt = dynamic(() => import('@/components/pwa/InstallPrompt'), { ssr: false });
const ServiceWorkerRegister = dynamic(
  () => import('@/components/pwa/ServiceWorkerRegister'),
  { ssr: false }
);

export default function DeferredClientShell() {
  const { isCartOpen, isWishlistOpen, isProfileOpen } = useStore();
  const [mountDrawers, setMountDrawers] = useState(false);
  const [mountExtras, setMountExtras] = useState(false);

  useEffect(() => {
    if (
      isCartOpen ||
      isWishlistOpen ||
      isProfileOpen ||
      (typeof window !== 'undefined' && window.location.search.includes('resetToken'))
    ) {
      setMountDrawers(true);
    }
  }, [isCartOpen, isWishlistOpen, isProfileOpen]);

  useEffect(() => {
    const timer = setTimeout(() => setMountExtras(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {mountDrawers && <Drawers />}
      {mountExtras && (
        <>
          <InstallPrompt />
          <ServiceWorkerRegister />
        </>
      )}
    </>
  );
}