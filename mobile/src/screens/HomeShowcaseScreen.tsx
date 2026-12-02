// mobile/src/screens/HomeShowcaseScreen.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronUp,
  ChevronDown,
  ShoppingBag,
  Heart,
  Star,
  ArrowRight,
  Search,
  Leaf,
  ShieldCheck,
  Truck,
  Sparkles,
} from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { FALLBACK_PRODUCTS, getProductImage } from '../utils/images';
import { useStore } from '../context/StoreContext';

const { width } = Dimensions.get('window');
const CARD_W = (width - 44) / 2;

const STORY_CATS = [
  { id: 'all', label: 'All', img: '/images/backpack.png', bg: '#163C30' },
  { id: 'backpacks', label: 'Backpacks', img: '/images/backpack.png', bg: '#16171A' },
  { id: 'travel-bags', label: 'Travel', img: '/images/suitcase.png', bg: '#D7E0EC' },
  { id: 'handbags', label: 'Satchels', img: '/images/briefcase.png', bg: '#EFE1D3' },
  { id: 'wallets', label: 'Wallets', img: '/images/wallet.png', bg: '#162133' },
];

export default function HomeShowcaseScreen({ navigation }: any) {
  const [showcaseProducts, setShowcaseProducts] = useState<any[]>(FALLBACK_PRODUCTS);
  const [allProducts, setAllProducts] = useState<any[]>(FALLBACK_PRODUCTS);
  const [index, setIndex] = useState(0);
  const [variantIdx, setVariantIdx] = useState(0);

  const { user, addToCart, toggleWishlist, isInWishlist, wishlist } = useStore();

  const animX = useRef(new Animated.Value(0)).current;
  const animY = useRef(new Animated.Value(0)).current;
  const animScale = useRef(new Animated.Value(1)).current;
  const animOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    apiFetch<{ products: any[] }>('/products?showcase=true')
      .then((res) => {
        if (res.products && res.products.length >= 2) setShowcaseProducts(res.products);
      })
      .catch(() => {});

    apiFetch<{ products: any[] }>('/products')
      .then((res) => {
        if (res.products?.length) setAllProducts(res.products);
      })
      .catch(() => {});
  }, []);

  const triggerArcEntrance = (dir: number) => {
    animX.setValue(dir > 0 ? width * 0.5 : -width * 0.5);
    animY.setValue(dir > 0 ? -90 : 100);
    animScale.setValue(0.75);
    animOpacity.setValue(0);

    Animated.parallel([
      Animated.spring(animX, { toValue: 0, useNativeDriver: true, friction: 7, tension: 50 }),
      Animated.spring(animY, { toValue: 0, useNativeDriver: true, friction: 7, tension: 50 }),
      Animated.spring(animScale, { toValue: 1, useNativeDriver: true, friction: 7 }),
      Animated.timing(animOpacity, { toValue: 1, duration: 260, useNativeDriver: true }),
    ]).start();
  };

  const switchProduct = (delta: number) => {
    const next = index + delta;
    if (next < 0 || next >= showcaseProducts.length) return;
    setIndex(next);
    setVariantIdx(0);
    triggerArcEntrance(delta);
  };

  const product = showcaseProducts[index] || showcaseProducts[0];
  const variant = product?.variants?.[variantIdx] || product?.variants?.[0];
  const theme = variant?.theme || {
    bg: '#16171A',
    text: '#F5F2EB',
    mutedText: '#A8A59E',
    accent: '#D4AF37',
    buttonBg: '#F5F2EB',
    buttonText: '#16171A',
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Sticky Myntra-style App Header */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <View style={styles.logoCircle}>
            <Leaf size={15} color="#D4AF37" />
          </View>
          <View>
            <Text style={styles.brandName}>VERDANT HIDE</Text>
            <Text style={styles.brandSub}>
              {user ? `Hi, ${user.name.split(' ')[0]}` : 'Plant-Based Carry'}
            </Text>
          </View>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => navigation.navigate('Collection')}
            style={styles.searchPill}
          >
            <Search size={14} color="#666" />
            <Text style={styles.searchPlaceholder}>Search bags...</Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate('Wishlist')}
            style={styles.topIconBtn}
          >
            <Heart size={18} color="#16171A" />
            {wishlist.length > 0 && (
              <View style={styles.dotBadge}>
                <Text style={styles.dotText}>{wishlist.length}</Text>
              </View>
            )}
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* 1. Category Story Circles */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.storyBar}
        >
          {STORY_CATS.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => navigation.navigate('Collection', { category: cat.id })}
              style={styles.storyItem}
            >
              <View style={[styles.storyRing, { backgroundColor: cat.bg }]}>
                <Image source={getProductImage(cat.img)} style={styles.storyImg} resizeMode="contain" />
              </View>
              <Text style={styles.storyLabel}>{cat.label}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 2. Signature Interactive Color-Morphing Arc Showcase Card */}
        <View style={[styles.heroCard, { backgroundColor: theme.bg }]}>
          <View style={styles.heroTopRow}>
            <View style={[styles.materialBadge, { borderColor: theme.accent }]}>
              <Text style={[styles.materialText, { color: theme.accent }]}>
                {product.material?.toUpperCase()}
              </Text>
            </View>
            <View style={styles.counterPill}>
              <Text style={styles.counterText}>
                0{index + 1}/0{showcaseProducts.length}
              </Text>
            </View>
          </View>

          <View style={styles.heroStage}>
            <Pressable
              onPress={() => navigation.navigate('ProductDetail', { slug: product.slug, product })}
            >
              <Animated.View
                style={{
                  opacity: animOpacity,
                  transform: [
                    { translateX: animX },
                    { translateY: animY },
                    { scale: animScale },
                    { rotate: '-3deg' },
                  ],
                }}
              >
                <Image
                  source={getProductImage(variant?.imageUrl)}
                  style={styles.heroImg}
                  resizeMode="contain"
                />
              </Animated.View>
            </Pressable>

            <View style={styles.heroArrows}>
              <Pressable
                onPress={() => switchProduct(-1)}
                disabled={index === 0}
                style={[styles.arrowBtn, index === 0 && { opacity: 0.35 }]}
              >
                <ChevronUp size={18} color="#16171A" />
              </Pressable>
              <Pressable
                onPress={() => switchProduct(1)}
                disabled={index === showcaseProducts.length - 1}
                style={[styles.arrowBtn, index === showcaseProducts.length - 1 && { opacity: 0.35 }]}
              >
                <ChevronDown size={18} color="#16171A" />
              </Pressable>
            </View>
          </View>

          <Text style={[styles.heroTitle, { color: theme.text }]}>
            {variant?.variantTitle || product.name}
          </Text>
          <Text numberOfLines={2} style={[styles.heroDesc, { color: theme.mutedText }]}>
            {variant?.variantNote || product.description}
          </Text>

          {/* Swatches + Price CTA */}
          <View style={styles.heroSwatchesRow}>
            <View style={styles.swatchList}>
              {(product.variants || []).map((v: any, idx: number) => (
                <Pressable
                  key={v._id || idx}
                  onPress={() => setVariantIdx(idx)}
                  style={[
                    styles.swatch,
                    { backgroundColor: v.colorHex },
                    idx === variantIdx && { borderWidth: 2.5, borderColor: theme.text },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.swatchName, { color: theme.mutedText }]}>
              {variant?.colorName}
            </Text>
          </View>

          <View style={styles.heroCtaRow}>
            <Pressable
              onPress={() => addToCart(product, variant)}
              style={[styles.heroAddBtn, { backgroundColor: theme.buttonBg }]}
            >
              <ShoppingBag size={15} color={theme.buttonText} />
              <Text style={[styles.heroAddText, { color: theme.buttonText }]}>
                ADD TO BAG · ₹{product.price.toLocaleString('en-IN')}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => toggleWishlist(product)}
              style={[styles.heroWishBtn, { borderColor: theme.mutedText }]}
            >
              <Heart
                size={18}
                color={isInWishlist(product._id) ? '#F43F5E' : theme.text}
                fill={isInWishlist(product._id) ? '#F43F5E' : 'transparent'}
              />
            </Pressable>
          </View>
        </View>

        {/* 3. Promo Offer Strip */}
        <Pressable
          onPress={() => navigation.navigate('Collection')}
          style={styles.promoBanner}
        >
          <Sparkles size={18} color="#D4AF37" />
          <View style={{ flex: 1 }}>
            <Text style={styles.promoTitle}>USE CODE: EARTH10</Text>
            <Text style={styles.promoSub}>10% OFF orders above ₹1,999 · Free Express Delivery</Text>
          </View>
          <ArrowRight size={16} color="#D4AF37" />
        </Pressable>

        {/* 4. Shop By Plant Material */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Shop by Bio-Material</Text>
          <Pressable onPress={() => navigation.navigate('Collection')}>
            <Text style={styles.seeAll}>View All</Text>
          </Pressable>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.matRow}>
          {[
            { key: 'cactus', title: 'Nopal Cactus', sub: 'Supple Matte', bg: '#EFE1D3' },
            { key: 'apple', title: 'Apple Skin', sub: 'Structured Gloss', bg: '#E2E8DA' },
            { key: 'pineapple', title: 'Piñatex & Cork', sub: 'Travel Tough', bg: '#D7E0EC' },
            { key: 'corn', title: 'Corn Bio-Polyol', sub: 'Sleek Precision', bg: '#F4EFE6' },
          ].map((m) => (
            <Pressable
              key={m.key}
              onPress={() => navigation.navigate('Collection', { material: m.key })}
              style={[styles.matCard, { backgroundColor: m.bg }]}
            >
              <Text style={styles.matCardTitle}>{m.title}</Text>
              <Text style={styles.matCardSub}>{m.sub}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 5. Myntra-Style 2-Column Trending Collection Grid */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Iconic Carry Edit</Text>
          <Pressable onPress={() => navigation.navigate('Collection')}>
            <Text style={styles.seeAll}>Explore All →</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {allProducts.slice(0, 6).map((item) => {
            const v = item.variants?.[0];
            return (
              <Pressable
                key={item._id}
                onPress={() => navigation.navigate('ProductDetail', { slug: item.slug, product: item })}
                style={styles.gridCard}
              >
                <View style={[styles.gridImgBox, { backgroundColor: v?.theme?.bg || '#EFE1D3' }]}>
                  <Image source={getProductImage(v?.imageUrl)} style={styles.gridImg} resizeMode="contain" />
                  <Pressable
                    onPress={() => toggleWishlist(item)}
                    style={styles.gridHeart}
                  >
                    <Heart
                      size={14}
                      color={isInWishlist(item._id) ? '#F43F5E' : '#16171A'}
                      fill={isInWishlist(item._id) ? '#F43F5E' : 'transparent'}
                    />
                  </Pressable>
                  <View style={styles.ratingBadge}>
                    <Text style={styles.ratingBadgeText}>{item.rating || 4.9}</Text>
                    <Star size={10} color="#F59E0B" fill="#F59E0B" />
                  </View>
                </View>

                <View style={styles.gridBody}>
                  <Text numberOfLines={1} style={styles.gridSeller}>
                    {item.vendorName || 'Verdant Hide'}
                  </Text>
                  <Text numberOfLines={1} style={styles.gridName}>
                    {item.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.gridMat}>
                    {item.material}
                  </Text>
                  <View style={styles.gridPriceRow}>
                    <Text style={styles.gridPrice}>₹{item.price.toLocaleString('en-IN')}</Text>
                    <Pressable onPress={() => addToCart(item, v)} style={styles.miniAdd}>
                      <Text style={styles.miniAddText}>+ Bag</Text>
                    </Pressable>
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* 6. Trust Bar */}
        <View style={styles.trustBar}>
          <View style={styles.trustItem}>
            <Truck size={18} color="#163C30" />
            <Text style={styles.trustText}>Free Shipping</Text>
          </View>
          <View style={styles.trustItem}>
            <ShieldCheck size={18} color="#163C30" />
            <Text style={styles.trustText}>14-Day Returns</Text>
          </View>
          <View style={styles.trustItem}>
            <Leaf size={18} color="#163C30" />
            <Text style={styles.trustText}>Cruelty-Free</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6F4EF' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#ECE9E0',
    gap: 10,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#16171A', alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: 13, fontWeight: '900', letterSpacing: 1, color: '#16171A' },
  brandSub: { fontSize: 10, color: '#5A6344', fontWeight: '700' },
  topActions: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 8 },
  searchPill: {
    flex: 1,
    maxWidth: 185,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F2EE',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchPlaceholder: { fontSize: 12, color: '#666' },
  topIconBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F2EE', alignItems: 'center', justifyContent: 'center' },
  dotBadge: { position: 'absolute', top: -2, right: -2, backgroundColor: '#E11D48', borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center' },
  dotText: { color: '#FFF', fontSize: 9, fontWeight: '900' },

  storyBar: { paddingHorizontal: 14, paddingVertical: 14, gap: 14 },
  storyItem: { alignItems: 'center', gap: 5 },
  storyRing: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#D4AF37', padding: 8 },
  storyImg: { width: 44, height: 44 },
  storyLabel: { fontSize: 11, fontWeight: '700', color: '#16171A' },

  heroCard: { marginHorizontal: 14, borderRadius: 28, padding: 18, gap: 8 },
  heroTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  materialBadge: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 3 },
  materialText: { fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  counterPill: { backgroundColor: 'rgba(130,130,130,0.35)', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  counterText: { color: '#FFF', fontSize: 10, fontWeight: '800' },
  heroStage: { height: 205, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  heroImg: { width: width * 0.58, height: 185 },
  heroArrows: { position: 'absolute', right: 0, gap: 8 },
  arrowBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', elevation: 3 },
  heroTitle: { fontSize: 24, fontWeight: '900', lineHeight: 28 },
  heroDesc: { fontSize: 12, lineHeight: 17 },
  heroSwatchesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  swatchList: { flexDirection: 'row', gap: 8 },
  swatch: { width: 22, height: 22, borderRadius: 11 },
  swatchName: { fontSize: 11, fontWeight: '700' },
  heroCtaRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  heroAddBtn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 99, paddingVertical: 13 },
  heroAddText: { fontSize: 11, fontWeight: '900', letterSpacing: 0.6 },
  heroWishBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },

  promoBanner: {
    marginHorizontal: 14,
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: '#163C30',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  promoTitle: { color: '#D4AF37', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  promoSub: { color: '#F5F2EB', fontSize: 11, marginTop: 1 },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, marginTop: 22, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#16171A' },
  seeAll: { fontSize: 12, fontWeight: '800', color: '#163C30' },

  matRow: { paddingHorizontal: 14, gap: 10 },
  matCard: { width: 145, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)' },
  matCardTitle: { fontSize: 14, fontWeight: '900', color: '#16171A' },
  matCardSub: { fontSize: 11, color: '#555', marginTop: 2 },

  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 12 },
  gridCard: { width: CARD_W, backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#ECE9E0' },
  gridImgBox: { height: 155, alignItems: 'center', justifyContent: 'center', padding: 12, position: 'relative' },
  gridImg: { width: '85%', height: 120 },
  gridHeart: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  ratingBadge: { position: 'absolute', bottom: 8, left: 8, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(255,255,255,0.92)', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 99 },
  ratingBadgeText: { fontSize: 10, fontWeight: '800' },
  gridBody: { padding: 12, gap: 3 },
  gridSeller: { fontSize: 10, fontWeight: '700', color: '#888', textTransform: 'uppercase' },
  gridName: { fontSize: 13, fontWeight: '800', color: '#16171A' },
  gridMat: { fontSize: 10, color: '#5A6344', fontWeight: '600' },
  gridPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  gridPrice: { fontSize: 14, fontWeight: '900', color: '#16171A' },
  miniAdd: { backgroundColor: '#16171A', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99 },
  miniAddText: { color: '#FFF', fontSize: 10, fontWeight: '800' },

  trustBar: { flexDirection: 'row', justifyContent: 'space-around', marginHorizontal: 14, marginTop: 22, backgroundColor: '#EAE5DC', borderRadius: 18, paddingVertical: 14 },
  trustItem: { alignItems: 'center', gap: 4 },
  trustText: { fontSize: 11, fontWeight: '800', color: '#163C30' },
});