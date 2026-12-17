// client/src/components/Navbar.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ShoppingBag, User, Search, Menu, X, ChevronDown } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { apiFetch } from '@/services/api';

interface NavbarProps {
  transparentMode?: boolean;
  isDarkTheme?: boolean;
}

function getInitials(name?: string): string {
  if (!name) return '';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Navbar({
  transparentMode = false,
  isDarkTheme = false,
}: NavbarProps) {
  const router = useRouter();
  const {
    user,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsProfileOpen,
  } = useStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [atelierOpen, setAtelierOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const textColor = transparentMode
    ? isDarkTheme
      ? 'text-[#F5F2EB]'
      : 'text-[#16171A]'
    : 'text-[#16171A]';

  const initials = getInitials(user?.name);

  useEffect(() => {
    const q = query.trim();
    if (!searchOpen || !q) {
      setSearchResults([]);
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await apiFetch<{ products: any[] }>(
          `/products?search=${encodeURIComponent(q)}`
        );
        if (active) setSearchResults((res.products || []).slice(0, 8));
      } catch {
        if (active) setSearchResults([]);
      } finally {
        if (active) setSearching(false);
      }
    }, 220);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setAtelierOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-40 px-3 py-3 sm:px-6 sm:py-4 md:px-10 transition-all duration-500"
      >
        <div
          className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2.5 sm:px-6 sm:py-3 transition-all duration-500 ${
            transparentMode
              ? 'bg-transparent border border-transparent shadow-none'
              : 'bg-white/85 backdrop-blur-md border border-black/10 shadow-sm'
          } ${textColor}`}
        >
          {/* Left: Mobile Hamburger + Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
              aria-expanded={mobileMenuOpen}
              className="flex md:hidden h-9 w-9 items-center justify-center rounded-full hover:bg-black/5"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <img
                src="/images/terova-logo.png"
                alt="TEROVA"
                className={`h-11 sm:h-13 md:h-14 w-auto object-contain transition-all duration-300 ${
                  transparentMode && isDarkTheme ? 'brightness-0 invert' : ''
                }`}
              />
            </Link>
          </div>

          {/* Center Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold uppercase tracking-[0.18em] text-inherit">
            <Link
              href="/collection"
              className="text-inherit hover:opacity-65 transition-opacity duration-200"
            >
              Collection
            </Link>
            <Link
              href="/know-leathers"
              className="text-inherit hover:opacity-65 transition-opacity duration-200"
            >
              K(NO)W Leathers
            </Link>
            <Link
              href="/blog"
              className="text-inherit hover:opacity-65 transition-opacity duration-200"
            >
              Journal
            </Link>

            <div
              className="relative text-inherit"
              onMouseEnter={() => setAtelierOpen(true)}
              onMouseLeave={() => setAtelierOpen(false)}
            >
              <button
                type="button"
                aria-expanded={atelierOpen}
                aria-haspopup="menu"
                onClick={() => setAtelierOpen((v) => !v)}
                className="inline-flex items-center gap-1 bg-transparent p-0 text-inherit font-semibold uppercase tracking-[0.18em] hover:opacity-65 transition-opacity duration-200 cursor-pointer"
              >
                <span>House</span>
                <ChevronDown className="h-3.5 w-3.5 text-current" />
              </button>

              {atelierOpen && (
                <div className="absolute left-0 top-full pt-3 w-52" role="menu">
                  <div className="rounded-2xl bg-white text-[#16171A] border border-black/10 shadow-xl p-2 flex flex-col text-[11px] font-bold tracking-[0.12em]">
                    <Link
                      href="/our-story"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      Our Story
                    </Link>
                    <Link
                      href="/partners"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      Clients &amp; Partners
                    </Link>
                    <Link
                      href="/testimonials"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      Testimonials
                    </Link>
                    <Link
                      href="/careers"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      Careers
                    </Link>
                    <Link
                      href="/faqs"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      FAQs
                    </Link>
                    <Link
                      href="/contact"
                      onClick={() => setAtelierOpen(false)}
                      className="rounded-xl px-3.5 py-2.5 hover:bg-[#F7F5EE]"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right: Search, Wishlist, Bag, Profile */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 transition"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 transition"
            >
              <Heart className="h-[18px] w-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 transition"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-bold text-[#16171A]">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <Link
                href="/profile"
                aria-label="My Profile"
                title={user.name}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D4AF37] text-[#16171A] text-xs font-black tracking-wider shadow-xs ring-2 ring-current/20 hover:scale-105 transition"
              >
                {initials}
              </Link>
            ) : (
              <button
                onClick={() => setIsProfileOpen(true)}
                aria-label="Sign In"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/5 transition"
              >
                <User className="h-[18px] w-[18px]" />
              </button>
            )}
          </div>
        </div>

        {/* Mobile Slide-Down Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-2 mx-auto max-w-7xl rounded-3xl bg-white/95 backdrop-blur-lg p-6 text-[#16171A] shadow-xl md:hidden border border-black/10"
            >
              <nav className="grid grid-cols-2 gap-3.5 text-xs font-bold uppercase tracking-widest">
                <Link href="/collection" onClick={() => setMobileMenuOpen(false)}>
                  Collection
                </Link>
                <Link href="/know-leathers" onClick={() => setMobileMenuOpen(false)}>
                  K(NO)W Leathers
                </Link>
                <Link href="/our-story" onClick={() => setMobileMenuOpen(false)}>
                  Our Story
                </Link>
                <Link href="/blog" onClick={() => setMobileMenuOpen(false)}>
                  Journal / Blog
                </Link>
                <Link href="/partners" onClick={() => setMobileMenuOpen(false)}>
                  Partners
                </Link>
                <Link href="/testimonials" onClick={() => setMobileMenuOpen(false)}>
                  Reviews
                </Link>
                <Link href="/careers" onClick={() => setMobileMenuOpen(false)}>
                  Careers
                </Link>
                <Link href="/faqs" onClick={() => setMobileMenuOpen(false)}>
                  FAQs
                </Link>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)}>
                  Contact Us
                </Link>
                <Link href="/profile" onClick={() => setMobileMenuOpen(false)}>
                  {user ? `Profile (${initials})` : 'Sign In'}
                </Link>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Global Live MongoDB Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search TEROVA catalog"
            className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="relative z-10 w-full max-w-xl rounded-3xl bg-white p-6 text-[#16171A] shadow-2xl"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-3 border-b border-black/10 pb-3"
              >
                <Search className="h-5 w-5 text-neutral-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search backpacks, cactus leather, wallets..."
                  className="flex-1 text-sm outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <X className="h-5 w-5" />
                </button>
              </form>
              <div className="mt-4 max-h-72 overflow-y-auto space-y-2">
                {searching && (
                  <p className="py-6 text-center text-xs text-neutral-400">Searching catalog...</p>
                )}
                {!searching && query.trim() && searchResults.length === 0 && (
                  <p className="py-6 text-center text-xs text-neutral-500">
                    No matching products found.
                  </p>
                )}
                {searchResults.map((p) => (
                  <Link
                    key={p._id || p.id}
                    href={`/product/${p.slug}`}
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    className="flex items-center gap-4 rounded-xl p-2.5 hover:bg-[#F6F4EF] transition"
                  >
                    <img
                      src={p.variants?.[0]?.imageUrl || p.image || '/images/backpack.png'}
                      alt={p.name}
                      className="h-12 w-12 object-contain"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-bold">{p.name}</p>
                      <p className="text-xs text-neutral-500">{p.material}</p>
                    </div>
                    <span className="text-xs font-black">₹{p.price.toLocaleString('en-IN')}</span>
                  </Link>
                ))}
                {query.trim() && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query.trim())}`}
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                    }}
                    className="block pt-2 text-center text-xs font-bold text-[#132617] hover:underline"
                  >
                    View all results for &ldquo;{query.trim()}&rdquo; →
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}