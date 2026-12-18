// client/src/app/orders/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Package, Truck } from 'lucide-react';
import { apiFetch } from '@/services/api';
import { useStore } from '@/context/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function MyOrdersPage() {
  const { user, setIsProfileOpen, showToast } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [returnOrder, setReturnOrder] = useState<any>(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnType, setReturnType] = useState<'Return' | 'Cancellation'>('Return');
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    apiFetch<{ orders: any[] }>('/orders/my-orders')
      .then((res) => setOrders(res.orders || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!returnOrder) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setReturnOrder(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [returnOrder]);

  const handleOpenInvoice = async (orderId: string) => {
    try {
      const token = localStorage.getItem('vh_token');
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBase}/orders/${orderId}/invoice?format=html`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Could not load invoice');
      const html = await res.text();
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: any) {
      showToast(err.message || 'Could not open invoice', 'error');
    }
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnOrder) return;
    setSubmittingReturn(true);
    try {
      const res = await apiFetch<{ returnRequest: any }>(
        `/orders/${returnOrder._id}/return-request`,
        {
          method: 'POST',
          body: JSON.stringify({ type: returnType, reason: returnReason }),
        }
      );
      showToast(`Request ${res.returnRequest.rmaNumber} submitted!`, 'success');
      setReturnOrder(null);
      setReturnReason('');
    } catch (err: any) {
      showToast(err.message || 'Could not submit request', 'error');
    } finally {
      setSubmittingReturn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 pt-28 pb-20 px-4 sm:px-6 md:px-12">
        <h1 className="mb-8 text-3xl font-black md:text-4xl">My Orders</h1>

        {!user ? (
          <div className="rounded-3xl bg-white p-10 text-center space-y-4">
            <p className="text-sm text-neutral-600">Sign in to view your placed orders.</p>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="rounded-full bg-[#16171A] px-7 py-3 text-xs font-bold uppercase tracking-widest text-white"
            >
              Sign In
            </button>
          </div>
        ) : loading ? (
          <p className="text-sm">Loading your orders...</p>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center space-y-4">
            <Package className="mx-auto h-10 w-10 text-neutral-400" />
            <p className="text-sm text-neutral-600">You haven’t placed any orders yet.</p>
            <Link
              href="/collection"
              className="inline-block rounded-full bg-[#16171A] px-7 py-3 text-xs font-bold uppercase tracking-widest text-white"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order._id} className="rounded-3xl bg-white p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 pb-3">
                  <div>
                    <span className="font-mono text-sm font-black">{order.orderNumber}</span>
                    <span className="ml-3 text-xs text-neutral-500">
                      {order.paymentMethod} · {order.paymentStatus}
                    </span>
                  </div>
                  <span className="rounded-full bg-[#E6EBE0] px-3.5 py-1 text-xs font-bold text-[#3F4D32]">
                    Order: {order.orderStatus}
                  </span>
                </div>

                {/* Per-Item Multi-Vendor Status & Tracking */}
                <div className="space-y-3">
                  {order.items.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#F9F8F5] p-3 text-sm"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-14 w-14 rounded-xl bg-white object-contain p-1"
                      />
                      <div className="flex-1 min-w-[180px]">
                        <p className="font-bold">{item.name}</p>
                        <p className="text-xs text-neutral-500">
                          {item.colorName} × {item.quantity} · Sold by{' '}
                          <strong className="text-black">
                            {item.vendorName || 'TEROVA Atelier'}
                          </strong>
                        </p>
                        {item.trackingNumber && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#163C30]">
                            <Truck className="h-3 w-3" /> Tracking: {item.trackingNumber}
                          </p>
                        )}
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-bold">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                        <span className="inline-block rounded-full bg-white border border-black/10 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                          {item.itemStatus || order.orderStatus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-3 text-sm font-black">
                  <span className="text-xs font-semibold text-neutral-500">
                    {order.couponCode
                      ? `Promo ${order.couponCode} (−₹${(order.discountAmount || 0).toLocaleString('en-IN')})`
                      : order.shippingFee > 0
                      ? `Shipping: ₹${order.shippingFee}`
                      : 'Free Express Delivery'}
                  </span>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleOpenInvoice(order._id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-black/20 px-4 py-1.5 text-xs font-bold hover:bg-neutral-100"
                    >
                      <FileText className="h-3.5 w-3.5" /> Invoice
                    </button>

                    {order.orderStatus !== 'Cancelled' && (
                      <button
                        type="button"
                        onClick={() => {
                          setReturnOrder(order);
                          setReturnType(order.orderStatus === 'Delivered' ? 'Return' : 'Cancellation');
                        }}
                        className="rounded-full border border-black/20 px-4 py-1.5 text-xs font-bold hover:bg-neutral-100"
                      >
                        {order.orderStatus === 'Delivered' ? 'Request Return' : 'Request Cancel'}
                      </button>
                    )}

                    <span>Total: ₹{order.totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Return / Cancellation Request Modal */}
      {returnOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Submit return or cancellation request"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleSubmitReturn}
            className="w-full max-w-md rounded-3xl bg-white p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-lg font-black">
              {returnType} Request — {returnOrder.orderNumber}
            </h3>
            <textarea
              id="return-reason"
              name="reason"
              required
              minLength={5}
              rows={3}
              value={returnReason}
              onChange={(e) => setReturnReason(e.target.value)}
              placeholder="Tell us the reason (min 5 characters)..."
              className="w-full rounded-xl border border-black/15 p-3 text-sm outline-none focus:border-black"
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setReturnOrder(null)}
                className="flex-1 rounded-full border py-2.5 text-xs font-bold"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={submittingReturn}
                className="flex-1 rounded-full bg-[#16171A] py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {submittingReturn ? 'Submitting...' : 'Submit Request'}
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}