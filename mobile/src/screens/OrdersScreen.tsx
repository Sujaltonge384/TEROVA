// mobile/src/screens/OrdersScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Truck } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { getProductImage } from '../utils/images';

export default function OrdersScreen({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ orders: any[] }>('/orders/my-orders')
      .then((res) => setOrders(res.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <ArrowLeft size={20} color="#16171A" />
        </Pressable>
        <Text style={styles.heading}>My Orders</Text>
      </View>

      {loading ? (
        <Text style={{ padding: 20 }}>Loading orders...</Text>
      ) : orders.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#666' }}>No orders placed yet.</Text>
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(o) => o._id}
          contentContainerStyle={{ padding: 16, gap: 14 }}
          renderItem={({ item: order }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.orderNo}>{order.orderNumber}</Text>
                <Text style={styles.badge}>{order.orderStatus}</Text>
              </View>
              {(order.items || []).map((it: any, idx: number) => (
                <View key={idx} style={styles.itemRow}>
                  <Image source={getProductImage(it.imageUrl)} style={styles.img} resizeMode="contain" />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '800', fontSize: 13 }}>{it.name}</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>
                      {it.colorName} × {it.quantity} · {it.vendorName || 'Verdant Hide'}
                    </Text>
                    {it.trackingNumber ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Truck size={11} color="#163C30" />
                        <Text style={{ fontSize: 10, fontWeight: '700', color: '#163C30' }}>
                          {it.trackingNumber}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={{ fontWeight: '800', fontSize: 12 }}>
                    {it.itemStatus || order.orderStatus}
                  </Text>
                </View>
              ))}
              <View style={styles.cardFoot}>
                <Text style={{ fontSize: 11, color: '#666' }}>{order.paymentMethod}</Text>
                <Text style={{ fontSize: 14, fontWeight: '900' }}>
                  Total: ₹{order.totalAmount.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: '#FFF' },
  heading: { fontSize: 20, fontWeight: '900' },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 8 },
  orderNo: { fontWeight: '900', fontSize: 14 },
  badge: { fontSize: 11, fontWeight: '800', color: '#163C30', backgroundColor: '#E6EBE0', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F9F8F5', padding: 10, borderRadius: 12 },
  img: { width: 46, height: 46, backgroundColor: '#FFF', borderRadius: 8 },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 8 },
});