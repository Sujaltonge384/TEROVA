// mobile/src/screens/WishlistScreen.tsx
import React from 'react';
import { View, Text, FlatList, Image, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../context/StoreContext';
import { getProductImage } from '../utils/images';

export default function WishlistScreen() {
  const { wishlist, addToCart, toggleWishlist } = useStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.heading}>Saved Wishlist</Text>
      {wishlist.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ color: '#666' }}>No saved pieces yet.</Text>
        </View>
      ) : (
        <FlatList
          data={wishlist}
          keyExtractor={(item) => item._id || item.id}
          contentContainerStyle={{ gap: 12 }}
          renderItem={({ item }) => {
            const v = item.variants?.[0];
            return (
              <View style={styles.card}>
                <Image source={getProductImage(v?.imageUrl || item.image)} style={styles.img} resizeMode="contain" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.price}>₹{Number(item.price || 0).toLocaleString('en-IN')}</Text>
                </View>
                <Pressable onPress={() => addToCart(item, v)} style={styles.btn}>
                  <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '800' }}>Move to Bag</Text>
                </Pressable>
                <Pressable onPress={() => toggleWishlist(item)} style={{ padding: 6 }}>
                  <Text style={{ color: '#E11D48', fontWeight: '800' }}>✕</Text>
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5EE', padding: 16 },
  heading: { fontSize: 26, fontWeight: '900', marginBottom: 14, color: '#132617' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 18, padding: 12, gap: 12 },
  img: { width: 58, height: 58, backgroundColor: '#F7F5EE', borderRadius: 12 },
  name: { fontWeight: '800', fontSize: 14, color: '#132617' },
  price: { fontWeight: '900', fontSize: 13, marginTop: 2, color: '#132617' },
  btn: { backgroundColor: '#132617', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99 },
});