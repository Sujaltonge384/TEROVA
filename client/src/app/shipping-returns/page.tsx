// client/src/app/shipping-returns/page.tsx
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function ShippingReturnsPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 pt-28 pb-20 px-6 md:px-12 space-y-8">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-900">
            Draft Policy · Pending Final Courier &amp; Legal Sign-Off
          </span>
          <h1 className="mt-3 text-4xl font-black md:text-5xl">
            Shipping, Returns &amp; Warranty Policy
          </h1>
        </div>

        <section className="rounded-3xl bg-white p-6 md:p-8 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-black">1. Shipping &amp; Dispatch (India)</h2>
          <p>
            Orders are planned for dispatch within 1–2 business days after payment verification
            (exact dispatch SLAs, courier partner details, and shipping fee thresholds will be
            finalised upon courier onboarding).
          </p>
        </section>

        <section className="rounded-3xl bg-white p-6 md:p-8 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-black">2. Returns &amp; Exchanges</h2>
          <p>
            Eligible unused items in original packaging with tags intact may be requested for return
            or exchange through your <Link href="/orders" className="underline font-bold">My Orders</Link> page.
            Final return window, exclusions, and reverse-pickup terms are subject to approved store policy.
          </p>
        </section>

        <section className="rounded-3xl bg-white p-6 md:p-8 space-y-3 text-sm leading-relaxed text-neutral-700">
          <h2 className="text-lg font-extrabold text-black">3. Care, Warranty &amp; Support</h2>
          <p>
            For damaged, defective, or wrong-SKU items, please raise a ticket on our Support page
            with your Order Number and photos.
          </p>
          <Link
            href="/contact"
            className="inline-block pt-2 text-xs font-bold uppercase tracking-widest text-[#163C30] underline"
          >
            Request Return or Support →
          </Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}