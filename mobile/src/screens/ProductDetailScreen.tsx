// mobile/src/screens/ProductDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ShoppingBag, Heart, Check, ShieldCheck } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { getProductImage } from '../utils/images';
import { useStore } from '../context/StoreContext';

export default function ProductDetailScreen({ route, navigation }: any) {
  const { slug, product: initialProduct } = route?.params || {};
  const [product, setProduct] = useState<any>(initialProduct);
  const [variantIdx, setVariantIdx] = useState(0);
  const [tab, setTab] = useState<'specs' | 'materials' | 'warranty'>('specs');
  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  useEffect(() => {
    if (slug) {
      apiFetch<{ product: any }>(`/products/${slug}`)
        .then((res) => { if (res.product) setProduct(res.product); })
        .catch(() => {});
    }
  }, [slug]);

  if (!product) return null;
  const v = product.variants?.[variantIdx] || product.variants?.[0];
  const pid = product._id || product.id;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={18} color="#132617" />
          <Text style={{ fontWeight: '700', fontSize: 13, color: '#132617' }}>Back</Text>
        </Pressable>

        <View style={[styles.heroCard, { backgroundColor: v?.theme?.bg || '#EFE1D3' }]}>
          <Image source={getProductImage(v?.imageUrl)} style={styles.img} resizeMode="contain" />
        </View>

        <View style={styles.body}>
          <Text style={styles.material}>{product.material}</Text>
          <Text style={styles.title}>{v?.variantTitle || product.name}</Text>
          <Text style={styles.seller}>
            Sold &amp; Fulfilled by{' '}
            <Text style={{ color: '#132617', fontWeight: '800' }}>
              {product.vendorName || 'TEROVA Atelier'}
            </Text>
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>₹{Number(product.price || 0).toLocaleString('en-IN')}</Text>
            <View style={styles.stockPill}>
              <Text style={styles.stockText}>
                {(v?.stock ?? 10) > 0 ? `In Stock (${v?.stock ?? 10} left)` : 'Out of Stock'}
              </Text>
            </View>
          </View>

          <Text style={styles.desc}>{v?.variantNote || product.description}</Text>

          <Text style={styles.label}>COLOUR: {v?.colorName}</Text>
          <View style={styles.swatchRow}>
            {(product.variants || []).map((item: any, idx: number) => (
              <Pressable
                key={item._id || idx}
                onPress={() => setVariantIdx(idx)}
                style={[styles.swatch, { backgroundColor: item.colorHex }, idx === variantIdx && styles.swatchActive]}
              />
            ))}
          </View>

          <View style={styles.tabRow}>
            {(['specs', 'materials', 'warranty'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, tab === t && { color: '#FFF' }]}>
                  {t === 'specs' ? 'Specs & Size' : t === 'materials' ? 'Material Breakdown' : 'Warranty'}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.specsBox}>
            {tab === 'specs' && (
              <>
                <Text style={{ fontSize: 13, fontWeight: '700', marginBottom: 8, color: '#132617' }}>
                  Dimensions: {product.dimensions || 'Standard Atelier Proportions'}
                </Text>
                {(product.specs || []).map((sp: string) => (
                  <View key={sp} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 3 }}>
                    <Check size={14} color="#132617" />
                    <Text style={{ fontSize: 12, color: '#444' }}>{sp}</Text>
                  </View>
                ))}
              </>
            )}
            {tab === 'materials' && (
              <View style={{ gap: 6 }}>
                <Text style={styles.matLine}><Text style={{ fontWeight: '800' }}>Exterior:</Text> {product.componentBreakdown?.exterior || product.material}</Text>
                <Text style={styles.matLine}><Text style={{ fontWeight: '800' }}>Backing:</Text> {product.componentBreakdown?.backing || 'Textile composite backing'}</Text>
                <Text style={styles.matLine}><Text style={{ fontWeight: '800' }}>Lining:</Text> {product.componentBreakdown?.lining || 'Organic cotton twill'}</Text>
                <Text style={styles.matLine}><Text style={{ fontWeight: '800' }}>Hardware:</Text> {product.componentBreakdown?.hardware || 'Brass-finish alloy & zips'}</Text>
                <Text style={styles.matLine}><Text style={{ fontWeight: '800' }}>Care:</Text> {product.careInstructions || 'Wipe with damp soft cloth.'}</Text>
              </View>
            )}
            {tab === 'warranty' && (
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <ShieldCheck size={24} color="#132617" />
                <Text style={{ flex: 1, fontSize: 12, color: '#444', lineHeight: 18 }}>
                  Includes TEROVA stitching &amp; hardware coverage plus 14-day returns on unused items.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.actions}>
            <Pressable
              disabled={v?.stock === 0}
              onPress={() => addToCart(product, v)}
              style={[styles.addBtn, v?.stock === 0 && { opacity: 0.4 }]}
            >
              <ShoppingBag size={16} color="#FFF" />
              <Text style={styles.addText}>ADD TO BAG</Text>
            </Pressable>
            <Pressable onPress={() => toggleWishlist(product)} style={styles.wishBtn}>
              <Heart
                size={20}
                color={isInWishlist(pid) ? '#F43F5E' : '#132617'}
                fill={isInWishlist(pid) ? '#F43F5E' : 'transparent'}
              />
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5EE' },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 16 },
  heroCard: { marginHorizontal: 16, borderRadius: 24, height: 270, alignItems: 'center', justifyContent: 'center' },
  img: { width: '75%', height: 215 },
  body: { padding: 20, gap: 10 },
  material: { fontSize: 11, fontWeight: '800', color: '#5A6344', textTransform: 'uppercase' },
  title: { fontSize: 25, fontWeight: '900', color: '#132617' },
  seller: { fontSize: 12, color: '#666' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  price: { fontSize: 22, fontWeight: '900', color: '#132617' },
  stockPill: { backgroundColor: '#DCFCE7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  stockText: { fontSize: 11, fontWeight: '800', color: '#166534' },
  desc: { fontSize: 14, lineHeight: 20, color: '#444' },
  label: { fontSize: 11, fontWeight: '800', color: '#666', marginTop: 4 },
  swatchRow: { flexDirection: 'row', gap: 10 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  swatchActive: { borderWidth: 3, borderColor: '#132617' },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  tabBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E2DA' },
  tabBtnActive: { backgroundColor: '#132617', borderColor: '#132617' },
  tabText: { fontSize: 11, fontWeight: '800', color: '#333' },
  specsBox: { backgroundColor: '#FFF', borderRadius: 16, padding: 14 },
  matLine: { fontSize: 12, color: '#444', lineHeight: 18 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
  addBtn: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: '#132617', borderRadius: 99, paddingVertical: 15 },
  addText: { color: '#FFF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  wishBtn: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#DDD' },
});
