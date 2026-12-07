// mobile/src/screens/OrdersScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Truck } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { getProductImage } from '../utils/images';
import { useStore } from '../context/StoreContext';

export default function OrdersScreen({ navigation }: any) {
  const { showToast } = useStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [returnOrder, setReturnOrder] = useState<any>(null);
  const [returnReason, setReturnReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadOrders = async () => {
    try {
      const res = await apiFetch<{ orders: any[] }>('/orders/my-orders');
      setOrders(res.orders || []);
    } catch {
      // Ignore
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleSubmitReturn = async () => {
    if (!returnOrder || returnReason.trim().length < 5) {
      showToast('Please enter a reason (min 5 characters)', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const type = returnOrder.orderStatus === 'Delivered' ? 'Return' : 'Cancellation';
      const res = await apiFetch<{ returnRequest: any }>(
        `/orders/${returnOrder._id}/return-request`,
        {
          method: 'POST',
          body: JSON.stringify({ type, reason: returnReason }),
        }
      );
      showToast(`Request ${res.returnRequest.rmaNumber} submitted!`, 'success');
      setReturnOrder(null);
      setReturnReason('');
    } catch (err: any) {
      showToast(err.message || 'Could not submit request', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()}>
          <ArrowLeft size={20} color="#132617" />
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
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadOrders();
              }}
              tintColor="#132617"
            />
          }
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
                    <Text style={{ fontWeight: '800', fontSize: 13, color: '#132617' }}>{it.name}</Text>
                    <Text style={{ fontSize: 11, color: '#666' }}>
                      {it.colorName} × {it.quantity} · {it.vendorName || 'TEROVA Atelier'}
                    </Text>
                    {it.trackingNumber ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Truck size={11} color="#132617" />
                        <Text style={{ fontSize: 10, fontWeight: '700', color: '#132617' }}>
                          {it.trackingNumber}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={{ fontWeight: '800', fontSize: 12, color: '#132617' }}>
                    {it.itemStatus || order.orderStatus}
                  </Text>
                </View>
              ))}
              <View style={styles.cardFoot}>
                {order.orderStatus !== 'Cancelled' ? (
                  <Pressable onPress={() => setReturnOrder(order)} style={styles.retBtn}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: '#132617' }}>
                      {order.orderStatus === 'Delivered' ? 'Request Return' : 'Request Cancel'}
                    </Text>
                  </Pressable>
                ) : (
                  <Text style={{ fontSize: 11, color: '#666' }}>{order.paymentMethod}</Text>
                )}
                <Text style={{ fontSize: 14, fontWeight: '900', color: '#132617' }}>
                  Total: ₹{Number(order.totalAmount || 0).toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          )}
        />
      )}

      {/* Return / Cancel Modal */}
      <Modal visible={Boolean(returnOrder)} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <Text style={{ fontSize: 17, fontWeight: '900', color: '#132617' }}>
              {returnOrder?.orderStatus === 'Delivered' ? 'Return' : 'Cancellation'} — {returnOrder?.orderNumber}
            </Text>
            <TextInput
              multiline
              numberOfLines={3}
              value={returnReason}
              onChangeText={setReturnReason}
              placeholder="Enter reason (min 5 characters)..."
              placeholderTextColor="#737373"
              style={styles.modalInput}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable onPress={() => setReturnOrder(null)} style={styles.cancelBtn}>
                <Text style={{ fontWeight: '800', fontSize: 12 }}>Close</Text>
              </Pressable>
              <Pressable onPress={handleSubmitReturn} disabled={submitting} style={styles.sendBtn}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>
                  {submitting ? 'Submitting...' : 'Submit'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F5EE' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, backgroundColor: '#FFF' },
  heading: { fontSize: 20, fontWeight: '900', color: '#132617' },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 10 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 8 },
  orderNo: { fontWeight: '900', fontSize: 14, color: '#132617' },
  badge: { fontSize: 11, fontWeight: '800', color: '#132617', backgroundColor: '#E6EBE0', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F9F8F5', padding: 10, borderRadius: 12 },
  img: { width: 46, height: 46, backgroundColor: '#FFF', borderRadius: 8 },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 10 },
  retBtn: { borderWidth: 1, borderColor: '#CCC', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 5 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFF', borderRadius: 24, padding: 20, gap: 12 },
  modalInput: { borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 12, padding: 12, minHeight: 80, textAlignVertical: 'top', color: '#16171A' },
  cancelBtn: { flex: 1, borderWidth: 1, borderColor: '#DDD', borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
  sendBtn: { flex: 1, backgroundColor: '#132617', borderRadius: 99, paddingVertical: 12, alignItems: 'center' },
});