// client/src/components/Drawers.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Heart,
  User,
  LogOut,
  Package,
  Shield,
  AlertCircle,
  Store,
  Download,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { apiFetch } from '@/services/api';

export default function Drawers() {
  const router = useRouter();
  const {
    user,
    cart,
    wishlist,
    isCartOpen,
    isWishlistOpen,
    isProfileOpen,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsProfileOpen,
    login,
    verify2FA,
    register,
    logout,
    updateQty,
    removeFromCart,
    addToCart,
    toggleWishlist,
    cartTotal,
    showToast,
  } = useStore();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot' | 'reset' | '2fa'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const APK_DOWNLOAD_URL = '/TEROVA.apk';

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const t = params.get('resetToken');
      if (t) {
        setResetToken(t);
        setAuthTab('reset');
        setIsProfileOpen(true);
      }
    }
  }, [setIsProfileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
        setIsWishlistOpen(false);
        setIsProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setIsCartOpen, setIsWishlistOpen, setIsProfileOpen]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');

    if (authTab === 'register' || authTab === 'reset') {
      if (password.length < 8 || !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
        setAuthError('Password must be 8+ characters and include letters and numbers.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authTab === 'login') {
        const res = await login(email, password);
        if (res?.requires2FA && res.tempToken) {
          setTempToken(res.tempToken);
          setOtpCode('');
          setAuthTab('2fa');
          setAuthNotice('Enter the 6-digit code from your Authenticator app.');
          return;
        }
        setName('');
        setEmail('');
        setPassword('');
      } else if (authTab === '2fa') {
        await verify2FA(tempToken, otpCode);
        setTempToken('');
        setOtpCode('');
        setPassword('');
        setEmail('');
        setAuthTab('login');
      } else if (authTab === 'register') {
        await register(name, email, password);
        setName('');
        setEmail('');
        setPassword('');
      } else if (authTab === 'forgot') {
        const res = await apiFetch<{ message: string }>('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        setAuthNotice(res.message || 'Reset link sent if the email is registered.');
      } else if (authTab === 'reset') {
        await apiFetch('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token: resetToken, password }),
        });
        showToast('Password updated! Please sign in.', 'success');
        setAuthTab('login');
        setPassword('');
        setResetToken('');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* CART DRAWER */}
      <AnimatePresence>
        {isCartOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            className="fixed inset-0 z-50 flex justify-end"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F9F8F5] text-[#16171A] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <ShoppingBag className="h-5 w-5" /> Your Bag
                </h3>
                <button onClick={() => setIsCartOpen(false)} aria-label="Close cart">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-4 no-scrollbar">
                {cart.length === 0 ? (
                  <p className="mt-20 text-center text-sm text-neutral-500">
                    Your bag is empty. Explore the collection to add plant-leather pieces.
                  </p>
                ) : (
                  cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-xs"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 object-contain rounded-lg bg-neutral-100 p-1"
                      />
                      <div className="flex-1">
                        <h4 className="text-sm font-bold">{item.name}</h4>
                        <p className="text-xs text-neutral-500">{item.colorName}</p>
                        <p className="mt-1 text-xs font-bold">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(item.productId, item.variantId, -1)}
                          aria-label="Decrease quantity"
                          className="rounded-full border p-1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.productId, item.variantId, 1)}
                          aria-label="Increase quantity"
                          className="rounded-full border p-1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => removeFromCart(item.productId, item.variantId)}
                          aria-label="Remove item"
                          className="ml-1 text-neutral-400 hover:text-rose-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="border-t border-black/10 pt-4 space-y-3">
                  <div className="flex justify-between text-sm font-bold">
                    <span>Subtotal</span>
                    <span>₹{cartTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-[11px] text-neutral-500">
                    Shipping &amp; promo codes calculated at checkout.
                  </p>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      router.push('/checkout');
                    }}
                    className="w-full rounded-full bg-[#16171A] py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-neutral-800 transition"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* WISHLIST DRAWER */}
      <AnimatePresence>
        {isWishlistOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Wishlist"
            className="fixed inset-0 z-50 flex justify-end"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsWishlistOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F9F8F5] text-[#16171A] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-black/10 pb-4">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <Heart className="h-5 w-5 text-rose-500" /> Saved Wishlist
                </h3>
                <button onClick={() => setIsWishlistOpen(false)} aria-label="Close wishlist">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto py-4 space-y-4 no-scrollbar">
                {wishlist.length === 0 ? (
                  <p className="mt-20 text-center text-sm text-neutral-500">
                    No saved items yet.
                  </p>
                ) : (
                  wishlist.map((product) => {
                    const pid = product._id || product.id;
                    const firstV = product.variants?.[0];
                    return (
                      <div
                        key={pid}
                        className="flex items-center gap-4 rounded-xl bg-white p-3 shadow-xs"
                      >
                        <img
                          src={firstV?.imageUrl || product.image}
                          alt={product.name}
                          className="h-16 w-16 object-contain rounded-lg bg-neutral-100 p-1"
                        />
                        <div className="flex-1">
                          <Link
                            href={`/product/${product.slug}`}
                            onClick={() => setIsWishlistOpen(false)}
                            className="text-sm font-bold hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="text-xs font-semibold">
                            ₹{product.price.toLocaleString('en-IN')}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            addToCart(product, firstV);
                            setIsWishlistOpen(false);
                          }}
                          className="rounded-full bg-[#16171A] px-3 py-1.5 text-[11px] font-bold text-white"
                        >
                          Move to Bag
                        </button>
                        <button
                          onClick={() => toggleWishlist(product)}
                          aria-label="Remove from wishlist"
                          className="text-neutral-400 hover:text-rose-500"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* AUTH / PROFILE MODAL */}
      <AnimatePresence>
        {isProfileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Account"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-7 text-[#16171A] shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="flex items-center gap-2 text-lg font-extrabold">
                  <User className="h-5 w-5" />
                  {user
                    ? 'Your Account'
                    : authTab === 'login'
                    ? 'Sign In'
                    : authTab === 'register'
                    ? 'Create Account'
                    : authTab === '2fa'
                    ? 'Two-Factor Verification'
                    : authTab === 'forgot'
                    ? 'Reset Password'
                    : 'Set New Password'}
                </h3>
                <button onClick={() => setIsProfileOpen(false)} aria-label="Close modal">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {user ? (
                <div className="space-y-3.5">
                  <div className="rounded-2xl bg-[#F6F4EF] p-4">
                    <p className="text-sm font-extrabold">{user.name}</p>
                    <p className="text-xs text-neutral-500">{user.email}</p>
                    <span className="mt-2 inline-block rounded-full bg-black px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {user.role}
                    </span>
                  </div>

                  <Link
                    href="/orders"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex w-full items-center gap-3 rounded-xl border border-black/10 p-3.5 text-sm font-bold hover:bg-neutral-50 transition"
                  >
                    <Package className="h-4 w-4" /> My Orders &amp; Invoices
                  </Link>
                  <Link
                    href="/vendor"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex w-full items-center gap-3 rounded-xl border border-black/10 p-3.5 text-sm font-bold hover:bg-neutral-50 transition"
                  >
                    <Store className="h-4 w-4 text-[#163C30]" />
                    {user.role === 'vendor' ? 'Vendor Seller Panel' : 'Sell With Us (Vendor Portal)'}
                  </Link>

                  {(user.role === 'admin' || (user.role as string) === 'staff') && (
                    <Link
                      href="/admin"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex w-full items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-50 p-3.5 text-sm font-bold text-amber-900 transition"
                    >
                      <Shield className="h-4 w-4" /> Admin Console
                    </Link>
                  )}

                  <a
                    href={APK_DOWNLOAD_URL}
                    download="TEROVA.apk"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex w-full items-center gap-3 rounded-xl border border-black/10 p-3.5 text-sm font-bold hover:bg-neutral-50 transition text-left"
                  >
                    <Download className="h-4 w-4 text-[#163C30]" /> Download Android App (APK)
                  </a>

                  <button
                    onClick={() => logout()}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-rose-200 py-3 text-xs font-bold uppercase tracking-widest text-rose-600 hover:bg-rose-50 transition"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              ) : (
                <>
                  {(authTab === 'login' || authTab === 'register') && (
                    <div className="mb-5 grid grid-cols-2 rounded-full bg-neutral-100 p-1 text-xs font-bold">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('login');
                          setAuthError('');
                          setAuthNotice('');
                        }}
                        className={`rounded-full py-2 transition ${
                          authTab === 'login' ? 'bg-[#163C30] text-white' : 'text-neutral-500'
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('register');
                          setAuthError('');
                          setAuthNotice('');
                        }}
                        className={`rounded-full py-2 transition ${
                          authTab === 'register' ? 'bg-[#163C30] text-white' : 'text-neutral-500'
                        }`}
                      >
                        Register
                      </button>
                    </div>
                  )}

                  {authError && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  {authNotice && (
                    <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>{authNotice}</span>
                    </div>
                  )}

                  <form onSubmit={handleAuthSubmit} className="space-y-3">
                    {authTab === '2fa' ? (
                      <input
                        autoFocus
                        type="text"
                        inputMode="numeric"
                        pattern="\d{6}"
                        maxLength={6}
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                        placeholder="6-digit Authenticator code"
                        className="w-full rounded-xl border border-black/15 px-3.5 py-3 text-center text-lg font-mono tracking-[0.4em] outline-none focus:border-black"
                      />
                    ) : (
                      <>
                        {authTab === 'register' && (
                          <input
                            id="drawer-name"
                            name="name"
                            autoComplete="name"
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Full name"
                            className="w-full rounded-xl border border-black/15 px-3.5 py-3 text-sm outline-none focus:border-black"
                          />
                        )}
                        {authTab !== 'reset' && (
                          <input
                            id="drawer-email"
                            name="email"
                            autoComplete="email"
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email address"
                            className="w-full rounded-xl border border-black/15 px-3.5 py-3 text-sm outline-none focus:border-black"
                          />
                        )}
                        {authTab === 'reset' && (
                          <input
                            type="text"
                            required
                            value={resetToken}
                            onChange={(e) => setResetToken(e.target.value)}
                            placeholder="Reset token from email"
                            className="w-full rounded-xl border border-black/15 px-3.5 py-3 text-xs font-mono outline-none focus:border-black"
                          />
                        )}
                        {authTab !== 'forgot' && (
                          <input
                            id="drawer-password"
                            name="password"
                            autoComplete={authTab === 'login' ? 'current-password' : 'new-password'}
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={
                              authTab === 'login'
                                ? 'Password'
                                : 'Password (8+ chars, letters & numbers)'
                            }
                            className="w-full rounded-xl border border-black/15 px-3.5 py-3 text-sm outline-none focus:border-black"
                          />
                        )}
                      </>
                    )}

                    {authTab === 'login' && (
                      <div className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('forgot');
                            setAuthError('');
                            setAuthNotice('');
                          }}
                          className="text-xs font-semibold text-[#163C30] hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-full bg-[#16171A] py-3.5 text-xs font-bold uppercase tracking-widest text-white hover:bg-neutral-800 disabled:opacity-50 transition"
                    >
                      {submitting
                        ? 'Please wait...'
                        : authTab === 'login'
                        ? 'Sign In'
                        : authTab === '2fa'
                        ? 'Verify Code'
                        : authTab === 'register'
                        ? 'Create Account'
                        : authTab === 'forgot'
                        ? 'Send Reset Link'
                        : 'Update Password'}
                    </button>

                    {(authTab === 'forgot' || authTab === 'reset' || authTab === '2fa') && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('login');
                          setTempToken('');
                          setOtpCode('');
                          setAuthError('');
                          setAuthNotice('');
                        }}
                        className="w-full text-center text-xs font-semibold text-neutral-500 hover:underline"
                      >
                        ← Back to Sign In
                      </button>
                    )}
                  </form>

                  <div className="pt-3 border-t border-black/10 mt-3">
                    <a
                      href={APK_DOWNLOAD_URL}
                      download="TEROVA.apk"
                      onClick={() => setIsProfileOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-black/10 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition"
                    >
                      <Download className="h-3.5 w-3.5 text-[#163C30]" /> Download Android App (APK)
                    </a>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}