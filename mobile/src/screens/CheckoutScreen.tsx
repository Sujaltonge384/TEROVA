// mobile/src/screens/CheckoutScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, ScrollView, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle2, MapPin, Tag } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { useStore } from '../context/StoreContext';

export default function CheckoutScreen({ navigation }: any) {
  const { user, cart, cartTotal, clearCart, refreshUser, showToast } = useStore();

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [saveAddress, setSaveAddress] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'CARD' | 'COD'>('UPI');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  useEffect(() => {
    if (user && !address.fullName) {
      setAddress((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        phone: user.phone || prev.phone,
      }));
    }
  }, [user]);

  const finalTotal = Math.max(0, cartTotal - (appliedCoupon?.discount || 0));

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const res = await apiFetch<{ code: string; discount: number; message: string }>(
        '/coupons/validate',
        {
          method: 'POST',
          body: JSON.stringify({
            code: couponCode,
            subtotal: cartTotal,
            items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          }),
        }
      );
      setAppliedCoupon({ code: res.code, discount: res.discount });
      showToast(res.message, 'success');
    } catch (err: any) {
      setAppliedCoupon(null);
      showToast(err.message || 'Invalid coupon', 'error');
    }
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      showToast('Please sign in on the Profile tab first.', 'info');
      navigation.navigate('MainTabs', { screen: 'Profile' });
      return;
    }
    if (address.fullName.trim().length < 2) return showToast('Enter full name', 'error');
    if (!/^[6-9]\d{9}$/.test(address.phone)) return showToast('Enter valid 10-digit mobile', 'error');
    if (address.addressLine.trim().length < 5) return showToast('Enter full address', 'error');
    if (!address.city || !address.state || !/^\d{6}$/.test(address.pincode)) {
      return showToast('Enter valid city, state & 6-digit PIN', 'error');
    }
    if (!agreed) return showToast('Please accept Terms & Return Policy', 'error');

    setPlacing(true);
    try {
      if (saveAddress) {
        const exists = (user.addresses || []).some(
          (a: any) => a.addressLine === address.addressLine && a.pincode === address.pincode
        );
        if (!exists) {
          await apiFetch('/user/addresses', {
            method: 'POST',
            body: JSON.stringify({ label: 'Home', ...address }),
          }).catch(() => {});
        }
      }

      let paymentDetails: any = undefined;
      if (paymentMethod !== 'COD') {
        const payOrder = await apiFetch<{ razorpayOrderId: string }>('/orders/create-payment', {
          method: 'POST',
          body: JSON.stringify({
            items: cart.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              slug: i.slug,
              colorName: i.colorName,
              quantity: i.quantity,
            })),
            couponCode: appliedCoupon?.code || '',
          }),
        });
        paymentDetails = { sandbox: true, razorpay_order_id: payOrder.razorpayOrderId };
      }

      const res = await apiFetch<{ order: any }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            slug: i.slug,
            colorName: i.colorName,
            quantity: i.quantity,
          })),
          shippingAddress: address,
          paymentMethod,
          paymentDetails,
          couponCode: appliedCoupon?.code || '',
        }),
      });

      clearCart();
      refreshUser();
      setPlacedOrder(res.order);
      showToast(`Order ${res.order.orderNumber} confirmed!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Order failed', 'error');
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.receipt}>
          <CheckCircle2 size={56} color="#059669" />
          <Text style={{ fontSize: 24, fontWeight: '900', color: '#16171A' }}>Order Confirmed!</Text>
          <Text style={{ textAlign: 'center', color: '#555', fontSize: 13 }}>
            Order <Text style={{ fontWeight: '900', color: '#000' }}>{placedOrder.orderNumber}</Text> for{' '}
            ₹{placedOrder.totalAmount.toLocaleString('en-IN')} ({placedOrder.paymentMethod}) has been placed.
          </Text>
          <Pressable
            onPress={() => navigation.replace('Orders')}
            style={[styles.placeBtn, { width: '100%' }]}
          >
            <Text style={styles.placeText}>VIEW MY ORDERS</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}>
        <Pressable onPress={() => navigation.goBack()} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <ArrowLeft size={18} color="#16171A" />
          <Text style={{ fontWeight: '800', fontSize: 16, color: '#16171A' }}>Checkout</Text>
        </Pressable>

        {!user && (
          <Pressable
            onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
            style={styles.warnBox}
          >
            <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E' }}>
              Tap here to Sign In so your saved addresses &amp; orders sync with the website!
            </Text>
          </Pressable>
        )}

        {/* Saved Addresses Chips (Synced from Website + App) */}
        {user?.addresses?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.secTitle}>1-Tap Saved Addresses</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
              {user.addresses.map((a: any) => (
                <Pressable
                  key={a._id}
                  onPress={() =>
                    setAddress({
                      fullName: a.fullName,
                      phone: a.phone,
                      addressLine: a.addressLine,
                      city: a.city,
                      state: a.state,
                      pincode: a.pincode,
                    })
                  }
                  style={styles.addrChip}
                >
                  <MapPin size={12} color="#163C30" />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#16171A' }}>
                    {a.label} ({a.pincode})
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Shipping Address Form with Clear Labels */}
        <View style={styles.card}>
          <Text style={styles.secTitle}>Shipping Address</Text>

          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput
            value={address.fullName}
            onChangeText={(t) => setAddress({ ...address, fullName: t })}
            placeholder="e.g. Sujal Tonge"
            placeholderTextColor="#737373"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>10-Digit Mobile Number</Text>
          <TextInput
            value={address.phone}
            onChangeText={(t) => setAddress({ ...address, phone: t })}
            placeholder="e.g. 9876543210"
            placeholderTextColor="#737373"
            keyboardType="phone-pad"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Street Address</Text>
          <TextInput
            value={address.addressLine}
            onChangeText={(t) => setAddress({ ...address, addressLine: t })}
            placeholder="Flat / House No., Building, Street"
            placeholderTextColor="#737373"
            style={styles.input}
          />

          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>City</Text>
              <TextInput
                value={address.city}
                onChangeText={(t) => setAddress({ ...address, city: t })}
                placeholder="e.g. Nagpur"
                placeholderTextColor="#737373"
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>State</Text>
              <TextInput
                value={address.state}
                onChangeText={(t) => setAddress({ ...address, state: t })}
                placeholder="e.g. Maharashtra"
                placeholderTextColor="#737373"
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>6-Digit PIN Code</Text>
          <TextInput
            value={address.pincode}
            onChangeText={(t) => setAddress({ ...address, pincode: t })}
            placeholder="e.g. 440001"
            placeholderTextColor="#737373"
            keyboardType="number-pad"
            style={styles.input}
          />

          <Pressable
            onPress={() => setSaveAddress(!saveAddress)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}
          >
            <View style={[styles.checkBox, saveAddress && styles.checkBoxOn]} />
            <Text style={{ fontSize: 12, fontWeight: '600', color: '#333' }}>
              Save address to my account (syncs with Website)
            </Text>
          </Pressable>
        </View>

        {/* Promo Code */}
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Tag size={15} color="#163C30" />
            <Text style={styles.secTitle}>Promo Code</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            <TextInput
              value={couponCode}
              onChangeText={setCouponCode}
              placeholder="Enter code (try EARTH10)"
              placeholderTextColor="#737373"
              autoCapitalize="characters"
              style={[styles.input, { flex: 1, marginBottom: 0 }]}
            />
            <Pressable onPress={handleApplyCoupon} style={styles.applyBtn}>
              <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>APPLY</Text>
            </Pressable>
          </View>
          {appliedCoupon && (
            <Text style={{ color: '#059669', fontSize: 12, fontWeight: '700', marginTop: 4 }}>
              ✓ {appliedCoupon.code} applied (−₹{appliedCoupon.discount.toLocaleString('en-IN')})
            </Text>
          )}
        </View>

        {/* Payment Method */}
        <View style={styles.card}>
          <Text style={styles.secTitle}>Payment Method</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
            {(['UPI', 'CARD', 'COD'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => setPaymentMethod(m)}
                style={[styles.payChip, paymentMethod === m && styles.payChipOn]}
              >
                <Text style={[{ fontSize: 12, fontWeight: '800', color: '#16171A' }, paymentMethod === m && { color: '#FFF' }]}>
                  {m}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Order Summary Card */}
        <View style={styles.card}>
          <Text style={styles.secTitle}>Order Summary ({cart.length} items)</Text>
          {cart.map((item) => (
            <View
              key={`${item.productId}-${item.variantId}`}
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}
            >
              <Text style={{ fontSize: 12, color: '#444', flex: 1 }}>
                {item.name} ({item.colorName}) × {item.quantity}
              </Text>
              <Text style={{ fontSize: 12, fontWeight: '800', color: '#16171A' }}>
                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
              </Text>
            </View>
          ))}
          <View style={{ borderTopWidth: 1, borderTopColor: '#EEE', paddingTop: 8, marginTop: 4, gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, color: '#666' }}>Subtotal</Text>
              <Text style={{ fontSize: 12, fontWeight: '700' }}>₹{cartTotal.toLocaleString('en-IN')}</Text>
            </View>
            {appliedCoupon && (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700' }}>
                  Discount ({appliedCoupon.code})
                </Text>
                <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700' }}>
                  −₹{appliedCoupon.discount.toLocaleString('en-IN')}
                </Text>
              </View>
            )}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12, color: '#666' }}>Shipping</Text>
              <Text style={{ fontSize: 12, color: '#059669', fontWeight: '700' }}>Free</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
              <Text style={{ fontSize: 14, fontWeight: '900', color: '#16171A' }}>Payable Total</Text>
              <Text style={{ fontSize: 16, fontWeight: '900', color: '#16171A' }}>
                ₹{finalTotal.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          onPress={() => setAgreed(!agreed)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 4 }}
        >
          <View style={[styles.checkBox, agreed && styles.checkBoxOn]} />
          <Text style={{ fontSize: 12, color: '#444', flex: 1 }}>
            I agree to the Terms of Sale, Privacy Notice, and 14-Day Return Policy.
          </Text>
        </Pressable>

        <Pressable onPress={handlePlaceOrder} disabled={placing} style={styles.placeBtn}>
          <Text style={styles.placeText}>
            {placing ? 'PLACING ORDER...' : `PLACE ORDER — ₹${finalTotal.toLocaleString('en-IN')}`}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  receipt: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14 },
  warnBox: { backgroundColor: '#FEF3C7', padding: 12, borderRadius: 14, borderWidth: 1, borderColor: '#FDE68A' },
  card: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 6 },
  secTitle: { fontSize: 15, fontWeight: '900', color: '#16171A' },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: '#555', textTransform: 'uppercase', marginTop: 4 },
  addrChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#F6F4EF', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 99, marginRight: 8, borderWidth: 1, borderColor: '#DDD' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    color: '#16171A',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    marginBottom: 4,
  },
  applyBtn: { backgroundColor: '#16171A', paddingHorizontal: 18, borderRadius: 12, justifyContent: 'center' },
  payChip: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#DDD', alignItems: 'center' },
  payChipOn: { backgroundColor: '#163C30', borderColor: '#163C30' },
  checkBox: { width: 18, height: 18, borderRadius: 5, borderWidth: 2, borderColor: '#163C30' },
  checkBoxOn: { backgroundColor: '#163C30' },
  placeBtn: { backgroundColor: '#16171A', borderRadius: 99, paddingVertical: 16, alignItems: 'center' },
  placeText: { color: '#FFF', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
});