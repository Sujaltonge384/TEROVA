// client/src/app/checkout/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import {
  CheckCircle2,
  Lock,
  CreditCard,
  Banknote,
  AlertCircle,
  Tag,
  X,
  MapPin,
  ShieldCheck,
  Check,
} from 'lucide-react';
import { apiFetch } from '@/services/api';
import { useStore } from '@/context/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { trackEvent } from '@/utils/analytics';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const { user, cart, cartTotal, clearCart, setIsProfileOpen, showToast } = useStore();

  const [storeRules, setStoreRules] = useState({
    freeShippingThreshold: 999,
    flatShippingFee: 99,
    codEnabled: true,
    razorpayEnabled: true,
  });

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState<'ONLINE' | 'COD'>('ONLINE');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  useEffect(() => {
    apiFetch<{ storeMeta: any }>('/cms/site')
      .then((res) => {
        if (res.storeMeta) {
          const rules = {
            freeShippingThreshold: res.storeMeta.freeShippingThreshold ?? 999,
            flatShippingFee: res.storeMeta.flatShippingFee ?? 99,
            codEnabled: res.storeMeta.codEnabled !== false,
            razorpayEnabled: res.storeMeta.razorpayEnabled !== false,
          };
          setStoreRules(rules);
          if (!rules.razorpayEnabled && rules.codEnabled) {
            setPaymentMethod('COD');
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.name || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const shippingFee =
    cartTotal >= storeRules.freeShippingThreshold ? 0 : storeRules.flatShippingFee;
  const finalTotal = Math.max(
    0,
    cartTotal - (appliedCoupon?.discount || 0) + shippingFee
  );

  const validateAddress = () => {
    if (address.fullName.trim().length < 2) return 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(address.phone))
      return 'Enter a valid 10-digit Indian mobile number.';
    if (address.addressLine.trim().length < 5) return 'Please enter your full street address.';
    if (!address.city.trim() || !address.state.trim()) return 'City and State are required.';
    if (!/^\d{6}$/.test(address.pincode)) return 'Enter a valid 6-digit PIN code.';
    return null;
  };

  const handleApplyCoupon = async () => {
    setError('');
    if (!couponInput.trim()) return;
    try {
      const res = await apiFetch<{ code: string; discount: number; message: string }>(
        '/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({
            code: couponInput,
            subtotal: cartTotal,
            items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          }),
        }
      );
      setAppliedCoupon({ code: res.code, discount: res.discount });
      showToast(res.message, 'success');
    } catch (err: any) {
      setAppliedCoupon(null);
      showToast(err.message || 'Invalid promo code', 'error');
    }
  };

  const finalizeOrder = async (payMethod: 'ONLINE' | 'COD', paymentDetails?: any) => {
    const payload = {
      items: cart.map((i) => ({
        productId: i.productId,
        variantId: i.variantId,
        slug: i.slug,
        colorName: i.colorName,
        quantity: i.quantity,
      })),
      shippingAddress: address,
      paymentMethod: payMethod,
      paymentDetails,
      couponCode: appliedCoupon?.code || '',
    };

    const res = await apiFetch<{ order: any }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    clearCart();
    setPlacedOrder(res.order);
    trackEvent('purchase', {
  transaction_id: res.order.orderNumber,
  currency: 'INR',
  value: res.order.totalAmount,
});
    showToast(`Order ${res.order.orderNumber} confirmed!`, 'success');
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setIsProfileOpen(true);
      showToast('Please sign in to complete your order.', 'info');
      return;
    }

    const validationErr = validateAddress();
    if (validationErr) {
      setError(validationErr);
      return;
    }

    if (!agreedToPolicy) {
      const msg = 'Please accept the Terms of Sale, Privacy Notice, and Return Policy.';
      setError(msg);
      showToast(msg, 'error');
      return;
    }

    setPlacing(true);
    trackEvent('begin_checkout', { currency: 'INR', value: finalTotal });
    try {
      // 1. CASH ON DELIVERY
      if (paymentMethod === 'COD') {
        await finalizeOrder('COD');
        return;
      }

      // 2. REAL RAZORPAY PAYMENT (UPI / CARDS / NETBANKING)
      const payOrder = await apiFetch<{
        sandbox: boolean;
        amount: number;
        currency: string;
        razorpayOrderId: string;
      }>('/orders/create-payment', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            slug: i.slug,
            colorName: i.colorName,
            quantity: i.quantity,
          })),
          couponCode: appliedCoupon?.code || '',
        }),
      });

      const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;

      // Local dev sandbox only (rejected in production by backend)
      if (payOrder.sandbox) {
        await finalizeOrder('ONLINE', { razorpay_order_id: payOrder.razorpayOrderId });
        return;
      }

      if (!rzpKey || typeof window.Razorpay === 'undefined') {
        throw new Error('Payment gateway failed to load. Please refresh and try again.');
      }

      const options = {
        key: rzpKey,
        amount: payOrder.amount,
        currency: payOrder.currency || 'INR',
        name: 'TEROVA Atelier',
        description: 'Plant-Based Bio-Leather Carry Order',
        image: '/images/terova-icon.png',
        order_id: payOrder.razorpayOrderId,
        handler: async (response: any) => {
          try {
            await finalizeOrder('ONLINE', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
          } catch (err: any) {
            setError(err.message || 'Payment signature verification failed.');
            setPlacing(false);
          }
        },
        prefill: {
          name: address.fullName,
          email: user.email,
          contact: address.phone,
        },
        notes: {
          shippingAddress: `${address.addressLine}, ${address.city} - ${address.pincode}`,
        },
        theme: {
          color: '#163C30',
        },
        modal: {
          ondismiss: () => {
            setPlacing(false);
            showToast('Payment window cancelled.', 'info');
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', (resp: any) => {
        setPlacing(false);
        setError(resp.error?.description || 'Payment was declined by bank/UPI. Please try again.');
      });
      razorpayInstance.open();
    } catch (err: any) {
      setError(err.message || 'Failed to initialize payment.');
      showToast(err.message || 'Payment failed', 'error');
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 pt-28 pb-20 px-4 sm:px-6 md:px-12">
        {placedOrder ? (
          <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 sm:p-10 text-center shadow-lg space-y-5">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
            <h1 className="text-3xl font-black">Order Confirmed!</h1>
            <p className="text-sm text-neutral-600">
              Thank you for choosing conscious craft. Your order{' '}
              <strong className="text-black font-mono">{placedOrder.orderNumber}</strong> is now{' '}
              <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold">
                {placedOrder.orderStatus}
              </span>
              .
            </p>
            <div className="rounded-2xl bg-[#F6F4EF] p-4 text-left text-xs space-y-1.5 border border-black/5">
              <p>
                <strong>Deliver To:</strong> {placedOrder.shippingAddress.fullName}
              </p>
              <p>
                {placedOrder.shippingAddress.addressLine}, {placedOrder.shippingAddress.city} -{' '}
                {placedOrder.shippingAddress.pincode}
              </p>
              {placedOrder.couponCode && (
                <p className="text-emerald-700 font-semibold">
                  Promo Applied ({placedOrder.couponCode}): −₹
                  {placedOrder.discountAmount?.toLocaleString('en-IN')}
                </p>
              )}
              <p className="pt-1 border-t border-black/10 font-bold">
                Total Paid: ₹{placedOrder.totalAmount?.toLocaleString('en-IN')} (
                {placedOrder.paymentMethod})
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Link
                href="/orders"
                className="rounded-full bg-[#163C30] px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white shadow-md hover:bg-[#112a22] transition"
              >
                Track My Orders
              </Link>
              <Link
                href="/collection"
                className="rounded-full border border-black/20 px-7 py-3.5 text-xs font-bold uppercase tracking-widest hover:bg-black/5 transition"
              >
                Continue Exploring
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <h1 className="text-3xl font-black">Your bag is empty</h1>
            <p className="text-sm text-neutral-500">Add pieces from the collection to proceed with checkout.</p>
            <Link
              href="/collection"
              className="inline-block rounded-full bg-[#16171A] px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-white"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left Column */}
            <form onSubmit={handlePlaceOrder} className="lg:col-span-7 space-y-8">
              <div>
                <h1 className="text-3xl font-black">Checkout</h1>
                {!user && (
                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs">
                    <span className="font-semibold text-amber-900">
                      Sign in required to save delivery address and track shipments.
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsProfileOpen(true)}
                      className="rounded-full bg-[#16171A] px-4 py-2 font-bold text-white"
                    >
                      Sign In
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* 1. SHIPPING ADDRESS */}
              <section className="rounded-3xl bg-white p-6 md:p-8 shadow-xs border border-black/5 space-y-4">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#163C30]" /> 1. Shipping Address
                </h2>

                {user?.addresses && user.addresses.length > 0 && (
                  <div className="space-y-2 pb-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                      Use Saved Address:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {user.addresses.map((sa: any) => (
                        <button
                          type="button"
                          key={sa._id}
                          onClick={() =>
                            setAddress({
                              fullName: sa.fullName,
                              phone: sa.phone,
                              addressLine: sa.addressLine,
                              city: sa.city,
                              state: sa.state,
                              pincode: sa.pincode,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#F6F4EF] px-3.5 py-1.5 text-xs font-bold hover:border-black"
                        >
                          <MapPin className="h-3 w-3 text-[#5A6344]" />
                          {sa.label} ({sa.pincode})
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">Full Name *</label>
                    <input
                      id="chk-name"
                      name="fullName"
                      autoComplete="name"
                      required
                      value={address.fullName}
                      onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                      placeholder="e.g. Aarav Sharma"
                      className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">Mobile Number *</label>
                    <input
                      id="chk-phone"
                      name="phone"
                      autoComplete="tel"
                      required
                      value={address.phone}
                      onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                      placeholder="10-digit mobile"
                      className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase text-neutral-500">Street Address *</label>
                  <input
                    id="chk-addr"
                    name="addressLine"
                    autoComplete="street-address"
                    required
                    value={address.addressLine}
                    onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                    placeholder="House / Flat No., Building, Street"
                    className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">City *</label>
                    <input
                      id="chk-city"
                      name="city"
                      autoComplete="address-level2"
                      required
                      value={address.city}
                      onChange={(e) => setAddress({ ...address, city: e.target.value })}
                      placeholder="City"
                      className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">State *</label>
                    <input
                      id="chk-state"
                      name="state"
                      autoComplete="address-level1"
                      required
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      placeholder="State"
                      className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">6-Digit PIN *</label>
                    <input
                      id="chk-pin"
                      name="pincode"
                      autoComplete="postal-code"
                      required
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      placeholder="Pincode"
                      className="mt-1 w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-black"
                    />
                  </div>
                </div>
              </section>

              {/* 2. PAYMENT METHOD SELECTION */}
              <section className="rounded-3xl bg-white p-6 md:p-8 shadow-xs border border-black/5 space-y-4">
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#163C30]" /> 2. Choose Payment Method
                </h2>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {storeRules.razorpayEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('ONLINE')}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        paymentMethod === 'ONLINE'
                          ? 'border-[#163C30] bg-[#163C30] text-white shadow-md'
                          : 'border-black/15 hover:bg-neutral-50 text-[#16171A]'
                      }`}
                    >
                      <Lock className="h-5 w-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-sm">Online Payment</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            paymentMethod === 'ONLINE' ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          UPI (GPay, PhonePe, Paytm, QR), Debit/Credit Cards &amp; Netbanking
                        </p>
                      </div>
                    </button>
                  )}

                  {storeRules.codEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${
                        paymentMethod === 'COD'
                          ? 'border-[#163C30] bg-[#163C30] text-white shadow-md'
                          : 'border-black/15 hover:bg-neutral-50 text-[#16171A]'
                      }`}
                    >
                      <Banknote className="h-5 w-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-sm">Cash on Delivery (COD)</p>
                        <p
                          className={`text-xs mt-0.5 ${
                            paymentMethod === 'COD' ? 'text-neutral-300' : 'text-neutral-500'
                          }`}
                        >
                          Pay with cash or UPI upon delivery to your doorstep
                        </p>
                      </div>
                    </button>
                  )}
                </div>
              </section>

              {/* Legal Policy Consent */}
              <label className="flex items-start gap-3 text-xs text-neutral-600 cursor-pointer select-none">
                <input
                  id="chk-policy"
                  name="agreedToPolicy"
                  type="checkbox"
                  checked={agreedToPolicy}
                  onChange={(e) => setAgreedToPolicy(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                    agreedToPolicy
                      ? 'border-[#132617] bg-[#132617] text-white'
                      : 'border-black/30 bg-white text-transparent'
                  }`}
                >
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </span>
                <span>
                  I agree to the{' '}
                  <Link href="/privacy-terms" className="underline font-semibold text-black">
                    Terms of Sale &amp; Privacy Notice
                  </Link>{' '}
                  and{' '}
                  <Link href="/shipping-returns" className="underline font-semibold text-black">
                    Shipping &amp; 14-Day Return Policy
                  </Link>
                  . <strong className="text-rose-600">*</strong>
                </span>
              </label>

              <button
                type="submit"
                disabled={placing}
                className="w-full rounded-full bg-[#163C30] py-4 text-xs font-black uppercase tracking-widest text-white shadow-lg hover:bg-[#112a22] transition disabled:opacity-50"
              >
                {placing
                  ? 'Processing Payment...'
                  : paymentMethod === 'ONLINE'
                  ? `Pay via UPI / Card — ₹${finalTotal.toLocaleString('en-IN')}`
                  : `Place COD Order — ₹${finalTotal.toLocaleString('en-IN')}`}
              </button>
            </form>

            {/* Right Column: Order Summary + Promo Code */}
            <aside className="lg:col-span-5">
              <div className="sticky top-28 rounded-3xl bg-white p-6 md:p-8 shadow-xs border border-black/5 space-y-5">
                <h2 className="text-lg font-extrabold">Order Summary</h2>

                <div className="space-y-3.5 max-h-72 overflow-y-auto no-scrollbar">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center gap-3.5"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-14 w-14 rounded-xl bg-[#F6F4EF] object-contain p-1 border border-black/5"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-bold text-neutral-900">{item.name}</p>
                        <p className="text-xs text-neutral-500">
                          {item.colorName} × {item.quantity}
                        </p>
                      </div>
                      <p className="text-sm font-bold">
                        ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Promo Code Box */}
                <div className="border-t border-black/10 pt-4">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-bold text-emerald-800">
                      <span className="inline-flex items-center gap-1.5">
                        <Tag className="h-3.5 w-3.5" /> {appliedCoupon.code} applied
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedCoupon(null);
                          setCouponInput('');
                        }}
                        aria-label="Remove promo code"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        id="chk-coupon"
                        name="couponCode"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Promo code (try EARTH10)"
                        className="flex-1 rounded-xl border border-black/15 px-3.5 py-2.5 text-xs uppercase outline-none focus:border-black"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="rounded-xl bg-[#16171A] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-neutral-800 transition"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                </div>

                {/* Totals Breakdown */}
                <div className="border-t border-black/10 pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-neutral-500">
                    <span>Subtotal</span>
                    <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>−₹{appliedCoupon.discount.toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-500">
                    <span>Express Delivery</span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-700 font-semibold">Free</span>
                    ) : (
                      <span>₹{shippingFee.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  <div className="flex justify-between text-lg font-black pt-2 border-t border-black/10">
                    <span>Payable Total</span>
                    <span>₹{finalTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[#F6F4EF] p-3 text-[11px] text-neutral-600">
                  <ShieldCheck className="h-4 w-4 text-[#163C30] shrink-0" />
                  <span>256-bit Encrypted checkout. PETA-Approved Vegan.</span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}