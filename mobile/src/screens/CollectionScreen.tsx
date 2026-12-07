// mobile/src/screens/CollectionScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  TextInput,
  StyleSheet,
  ScrollView,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Heart, ShoppingBag, ArrowUpDown } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { FALLBACK_PRODUCTS, getProductImage } from '../utils/images';
import { useStore } from '../context/StoreContext';

const { width } = Dimensions.get('window');
const CARD_W = (width - 44) / 2;

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'backpacks', label: 'Backpacks' },
  { id: 'travel-bags', label: 'Travel' },
  { id: 'handbags', label: 'Satchels' },
  { id: 'wallets', label: 'Wallets' },
];
const MATERIALS = ['all', 'cactus', 'apple', 'pineapple', 'corn'];

export default function CollectionScreen({ navigation, route }: any) {
  const [items, setItems] = useState<any[]>(FALLBACK_PRODUCTS);
  const [category, setCategory] = useState(route?.params?.category || 'all');
  const [material, setMaterial] = useState(route?.params?.material || 'all');
  const [sortBy, setSortBy] = useState<'featured' | 'asc' | 'desc'>('featured');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const { addToCart, toggleWishlist, isInWishlist } = useStore();

  useEffect(() => {
    if (route?.params?.category) setCategory(route.params.category);
    if (route?.params?.material) setMaterial(route.params.material);
  }, [route?.params]);

  const loadProducts = async () => {
    try {
      const res = await apiFetch<{ products: any[] }>('/products');
      if (res.products?.length) setItems(res.products);
    } catch {
      // Keep fallback
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const cycleSort = () => {
    setSortBy((s) => (s === 'featured' ? 'asc' : s === 'asc' ? 'desc' : 'featured'));
  };

  const filtered = items
    .filter((p) => (category === 'all' ? true : p.category === category))
    .filter((p) => (material === 'all' ? true : p.material?.toLowerCase().includes(material)))
    .filter((p) =>
      !query.trim()
        ? true
        : p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.material?.toLowerCase().includes(query.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'asc') return a.price - b.price;
      if (sortBy === 'desc') return b.price - a.price;
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topRow}>
        <Text style={styles.heading}>The Collection</Text>
        <Pressable onPress={cycleSort} style={styles.sortBtn}>
          <ArrowUpDown size={13} color="#132617" />
          <Text style={styles.sortText}>
            {sortBy === 'featured' ? 'Featured' : sortBy === 'asc' ? '₹ Low→High' : '₹ High→Low'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <Search size={16} color="#666" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search backpacks, cactus leather, wallets..."
          placeholderTextColor="#737373"
          style={styles.searchInput}
        />
      </View>

      {/* Category Chips — Fixed height/flexShrink so never squished */}
      <View style={styles.pillWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillScrollContent}
        >
          {CATEGORIES.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[styles.pill, category === c.id && styles.pillDark]}
            >
              <Text style={[styles.pillText, category === c.id && { color: '#FFF' }]}>
                {c.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Material Chips */}
      <View style={styles.pillWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillScrollContent}
        >
          {MATERIALS.map((m) => (
            <Pressable
              key={m}
              onPress={() => setMaterial(m)}
              style={[styles.pill, material === m && styles.pillGreen]}
            >
              <Text style={[styles.pillText, material === m && { color: '#FFF' }]}>
                {m === 'all' ? 'All Materials' : `${m.toUpperCase()} LEATHER`}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        numColumns={2}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProducts();
            }}
            tintColor="#132617"
          />
        }
        columnWrapperStyle={{ justifyContent: 'space-between', marginBottom: 12 }}
        contentContainerStyle={{ paddingBottom: 24, paddingTop: 4 }}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 40, color: '#666' }}>
            No matching pieces found.
          </Text>
        }
        renderItem={({ item }) => {
          const v = item.variants?.[0];
          const sellerLabel =
            !item.vendorName || item.vendorName === 'Verdant Hide House'
              ? 'TEROVA Atelier'
              : item.vendorName;
          return (
            <Pressable
              onPress={() => navigation.navigate('ProductDetail', { slug: item.slug, product: item })}
              style={styles.card}
            >
              <View style={[styles.imgWrap, { backgroundColor: v?.theme?.bg || '#EFE1D3' }]}>
                <Image source={getProductImage(v?.imageUrl)} style={styles.img} resizeMode="contain" />
                <Pressable onPress={() => toggleWishlist(item)} style={styles.heartBtn}>
                  <Heart
                    size={14}
                    color={isInWishlist(item._id) ? '#F43F5E' : '#16171A'}
                    fill={isInWishlist(item._id) ? '#F43F5E' : 'transparent'}
                  />
                </Pressable>
              </View>
              <View style={styles.cardBody}>
                <Text numberOfLines={1} style={styles.seller}>
                  {sellerLabel}
                </Text>
                <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
                <Text numberOfLines={1} style={styles.mat}>{item.material}</Text>
                <View style={styles.cardBottom}>
                  <Text style={styles.price}>₹{Number(item.price || 0).toLocaleString('en-IN')}</Text>
                  <Pressable onPress={() => addToCart(item, v)} style={styles.addSmall}>
                    <ShoppingBag size={12} color="#FFF" />
                    <Text style={{ color: '#FFF', fontSize: 10, fontWeight: '800' }}>Add</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5EE', paddingHorizontal: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 10 },
  heading: { fontSize: 24, fontWeight: '900', color: '#132617' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFF', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: '#E5E2DA' },
  sortText: { fontSize: 11, fontWeight: '800', color: '#132617' },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 9, gap: 8, marginBottom: 10 },
  searchInput: { flex: 1, fontSize: 13, color: '#16171A' },
  pillWrapper: { flexShrink: 0, flexGrow: 0, marginBottom: 10 },
  pillScrollContent: { alignItems: 'center', paddingVertical: 2 },
  pill: {
    backgroundColor: '#FFF',
    borderRadius: 99,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E5E2DA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillDark: { backgroundColor: '#16171A', borderColor: '#16171A' },
  pillGreen: { backgroundColor: '#132617', borderColor: '#132617' },
  pillText: { fontSize: 12, lineHeight: 16, fontWeight: '800', color: '#333', includeFontPadding: false },
  card: { width: CARD_W, backgroundColor: '#FFF', borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: '#ECE9E0' },
  imgWrap: { height: 150, alignItems: 'center', justifyContent: 'center', padding: 10, position: 'relative' },
  img: { width: '85%', height: 115 },
  heartBtn: { position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  cardBody: { padding: 12, gap: 3 },
  seller: { fontSize: 10, fontWeight: '700', color: '#888', textTransform: 'uppercase' },
  name: { fontSize: 14, fontWeight: '800', color: '#16171A' },
  mat: { fontSize: 10, fontWeight: '700', color: '#5A6344' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  price: { fontSize: 15, fontWeight: '900', color: '#16171A' },
  addSmall: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#132617', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 },
});