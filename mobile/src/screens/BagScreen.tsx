// mobile/src/screens/BagScreen.tsx
import React from 'react';
import { View, Text, FlatList, Image, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Minus, Plus, Trash2 } from 'lucide-react-native';
import { useStore } from '../context/StoreContext';
import { getProductImage } from '../utils/images';

export default function BagScreen({ navigation }: any) {
  const { cart, cartTotal, updateQty, removeFromCart } = useStore();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.heading}>Your Bag</Text>
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Text style={{ color: '#666', marginBottom: 14 }}>Your bag is empty.</Text>
          <Pressable onPress={() => navigation.navigate('Collection')} style={styles.checkoutBtn}>
            <Text style={styles.checkoutText}>EXPLORE COLLECTION</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <FlatList
            data={cart}
            keyExtractor={(i) => `${i.productId}-${i.variantId}`}
            contentContainerStyle={{ gap: 12 }}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Image source={getProductImage(item.image)} style={styles.img} resizeMode="contain" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.sub}>{item.colorName}</Text>
                  <Text style={styles.price}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</Text>
                </View>
                <View style={styles.qtyRow}>
                  <Pressable onPress={() => updateQty(item.productId, item.variantId, -1)} style={styles.qtyBtn}>
                    <Minus size={14} color="#132617" />
                  </Pressable>
                  <Text style={{ fontWeight: '800', color: '#132617' }}>{item.quantity}</Text>
                  <Pressable onPress={() => updateQty(item.productId, item.variantId, 1)} style={styles.qtyBtn}>
                    <Plus size={14} color="#132617" />
                  </Pressable>
                  <Pressable onPress={() => removeFromCart(item.productId, item.variantId)} style={{ marginLeft: 4 }}>
                    <Trash2 size={16} color="#E11D48" />
                  </Pressable>
                </View>
              </View>
            )}
          />
          <View style={styles.footer}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <Text style={{ fontWeight: '700', color: '#132617' }}>Subtotal (Free Express Shipping)</Text>
              <Text style={{ fontSize: 18, fontWeight: '900', color: '#132617' }}>
                ₹{cartTotal.toLocaleString('en-IN')}
              </Text>
            </View>
            <Pressable onPress={() => navigation.navigate('Checkout')} style={styles.checkoutBtn}>
              <Text style={styles.checkoutText}>PROCEED TO CHECKOUT</Text>
            </Pressable>
          </View>
        </>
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
  sub: { fontSize: 11, color: '#666' },
  price: { fontWeight: '900', fontSize: 13, marginTop: 2, color: '#132617' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyBtn: { padding: 6, borderRadius: 99, borderWidth: 1, borderColor: '#DDD' },
  footer: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, marginTop: 12 },
  checkoutBtn: { backgroundColor: '#132617', borderRadius: 99, paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center' },
  checkoutText: { color: '#FFF', fontSize: 12, fontWeight: '800', letterSpacing: 1 },
});