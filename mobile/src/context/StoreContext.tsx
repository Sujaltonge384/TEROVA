// mobile/src/context/StoreContext.tsx
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiFetch } from '../services/api';

export interface CartItem {
  productId: string;
  variantId: string;
  slug: string;
  name: string;
  colorName: string;
  image: string;
  price: number;
  quantity: number;
}

interface StoreContextType {
  user: any;
  authLoading: boolean;
  cart: CartItem[];
  wishlist: any[];
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  addToCart: (product: any, variant?: any) => void;
  updateQty: (productId: string, variantId: string, delta: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: any) => void;
  isInWishlist: (productId: string) => boolean;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  cartCount: number;
  cartTotal: number;
}

const isMongoId = (id?: string) => Boolean(id && /^[0-9a-fA-F]{24}$/.test(id));
const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = await AsyncStorage.getItem('terova_token');
    if (!token) {
      setAuthLoading(false);
      return;
    }
    try {
      const res = await apiFetch<{ user: any }>('/auth/me');
      const u = res.user;
      setUser(u);
      if (u.wishlist?.length) setWishlist(u.wishlist);
      if (u.cart?.length) {
        const mapped: CartItem[] = u.cart
          .filter((c: any) => c.product)
          .map((c: any) => {
            const v =
              c.product.variants?.find((x: any) => x._id === c.variantId) ||
              c.product.variants?.[0];
            return {
              productId: c.product._id,
              variantId: c.variantId,
              slug: c.product.slug,
              name: v?.variantTitle || c.product.name,
              colorName: v?.colorName || 'Default',
              image: v?.imageUrl || '/images/backpack.png',
              price: c.product.price,
              quantity: c.quantity,
            };
          });
        setCart(mapped);
      }
    } catch {
      await AsyncStorage.removeItem('terova_token');
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    (async () => {
      const [cRaw, wRaw] = await Promise.all([
        AsyncStorage.getItem('terova_cart'),
        AsyncStorage.getItem('terova_wishlist'),
      ]);
      if (cRaw) setCart(JSON.parse(cRaw));
      if (wRaw) setWishlist(JSON.parse(wRaw));
      await refreshUser();
    })();
  }, [refreshUser]);

  useEffect(() => {
    AsyncStorage.setItem('terova_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    AsyncStorage.setItem('terova_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const login = async (email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await AsyncStorage.setItem('terova_token', res.token);
    setUser(res.user);
    showToast(`Welcome back, ${res.user.name}!`, 'success');
    refreshUser();
  };

  const register = async (name: string, email: string, password: string) => {
    const res = await apiFetch<{ token: string; user: any }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    await AsyncStorage.setItem('terova_token', res.token);
    setUser(res.user);
    showToast(`Welcome to TEROVA, ${res.user.name}!`, 'success');
  };

  const logout = async () => {
    await AsyncStorage.removeItem('terova_token');
    setUser(null);
    showToast('Signed out cleanly.', 'info');
  };

  const addToCart = (product: any, variant?: any) => {
    const v = variant || product.variants?.[0];
    const pid = product._id || product.id;
    const vid = v?._id || 'default';

    if (v && v.stock === 0) {
      showToast('This finish is currently out of stock.', 'error');
      return;
    }

    let nextQty = 1;
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === pid && i.variantId === vid);
      if (existing) {
        nextQty = existing.quantity + 1;
        return prev.map((i) =>
          i.productId === pid && i.variantId === vid ? { ...i, quantity: nextQty } : i
        );
      }
      return [
        ...prev,
        {
          productId: pid,
          variantId: vid,
          slug: product.slug,
          name: v?.variantTitle || product.name,
          colorName: v?.colorName || 'Default',
          image: v?.imageUrl || product.image,
          price: product.price,
          quantity: 1,
        },
      ];
    });

    if (user && isMongoId(pid) && isMongoId(vid)) {
      apiFetch('/user/cart', {
        method: 'POST',
        body: JSON.stringify({ productId: pid, variantId: vid, quantity: nextQty }),
      }).catch(() => {});
    }
    showToast(`Added "${product.name}" to bag`, 'success');
  };

  const updateQty = (productId: string, variantId: string, delta: number) => {
    let nextQty = 0;
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.productId === productId && i.variantId === variantId) {
            nextQty = i.quantity + delta;
            return { ...i, quantity: nextQty };
          }
          return i;
        })
        .filter((i) => i.quantity > 0)
    );

    if (user && isMongoId(productId) && isMongoId(variantId)) {
      apiFetch('/user/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, variantId, quantity: Math.max(0, nextQty) }),
      }).catch(() => {});
    }
  };

  const removeFromCart = (productId: string, variantId: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variantId === variantId)));
    if (user && isMongoId(productId) && isMongoId(variantId)) {
      apiFetch('/user/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, variantId, quantity: 0 }),
      }).catch(() => {});
    }
    showToast('Removed from bag', 'info');
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (product: any) => {
    const pid = product._id || product.id;
    const exists = wishlist.some((p) => (p._id || p.id) === pid);
    setWishlist((prev) =>
      exists ? prev.filter((p) => (p._id || p.id) !== pid) : [...prev, product]
    );
    if (user && isMongoId(pid)) {
      apiFetch('/user/wishlist', {
        method: 'POST',
        body: JSON.stringify({ productId: pid }),
      }).catch(() => {});
    }
    showToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist!', exists ? 'info' : 'success');
  };

  const isInWishlist = (productId: string) =>
    wishlist.some((p) => (p._id || p.id) === productId);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        wishlist,
        login,
        register,
        logout,
        refreshUser,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        isInWishlist,
        showToast,
        cartCount,
        cartTotal,
      }}
    >
      {children}
      {toast && (
        <View style={[styles.toast, toast.type === 'error' ? styles.toastErr : styles.toastOk]}>
          <Text style={styles.toastText}>{toast.msg}</Text>
        </View>
      )}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be inside StoreProvider');
  return ctx;
};

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    bottom: 84,
    left: 20,
    right: 20,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 99,
    alignItems: 'center',
    elevation: 6,
  },
  toastOk: { backgroundColor: '#132617', borderWidth: 1, borderColor: '#D4AF37' },
  toastErr: { backgroundColor: '#DC2626' },
  toastText: { color: '#F7F5EE', fontSize: 12, fontWeight: '700' },
});