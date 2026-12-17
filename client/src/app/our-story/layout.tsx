import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Our Story',
  description: 'How TEROVA replaces animal hide and virgin PVC with audited botanical leathers.',
};
export default function Layout({ children }: { children: React.ReactNode }) { return children; }