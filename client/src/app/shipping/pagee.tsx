// client/src/app/shipping/page.tsx
import { redirect } from 'next/navigation';
export default function ShippingRedirect() {
  redirect('/shipping-returns');
}