// mobile/src/screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Package, MapPin, Plus, Trash2, Eye, EyeOff, Sparkles } from 'lucide-react-native';
import { apiFetch } from '../services/api';
import { useStore } from '../context/StoreContext';

function getInitials(name?: string) {
  if (!name) return 'VH';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfileScreen({ navigation }: any) {
  const { user, login, register, logout, refreshUser, showToast } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);

  const [phone, setPhone] = useState('');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
  });

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const handleAuth = async () => {
    setBusy(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(name, email, password);
    } catch (err: any) {
      showToast(err.message || 'Auth failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      await apiFetch('/user/profile', { method: 'PUT', body: JSON.stringify({ name, phone }) });
      await refreshUser();
      showToast('Profile synced!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleAddAddress = async () => {
    try {
await apiFetch('/user/addresses', { method: 'POST', body: JSON.stringify(newAddr) });
      setShowAddrForm(false);
      setNewAddr({ label: 'Home', fullName: '', phone: '', addressLine: '', city: '', state: '', pincode: '' });
      showToast('Address saved to account!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAddress = async (addrId: string) => {
    await apiFetch(`/user/addresses/${addrId}`, { method: 'DELETE' });
    await refreshUser();
    showToast('Address removed', 'info');
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.authWrap}>
        <View style={styles.card}>
          <Text style={styles.heading}>{mode === 'login' ? 'Sign In' : 'Create Account'}</Text>
          <Text style={{ fontSize: 12, color: '#555', textAlign: 'center' }}>
            Use the same account as the website—your cart, wishlist, addresses &amp; orders sync automatically.
          </Text>

          <View style={styles.switchRow}>
            <Pressable onPress={() => setMode('login')} style={[styles.tab, mode === 'login' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'login' && { color: '#FFF' }]}>Sign In</Text>
            </Pressable>
            <Pressable onPress={() => setMode('register')} style={[styles.tab, mode === 'register' && styles.tabActive]}>
              <Text style={[styles.tabText, mode === 'register' && { color: '#FFF' }]}>Register</Text>
            </Pressable>
          </View>

          {mode === 'register' && (
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Sujal Tonge"
                placeholderTextColor="#737373"
                style={styles.input}
              />
            </View>
          )}

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="name@example.com"
              placeholderTextColor="#737373"
              autoCapitalize="none"
              keyboardType="email-address"
              style={styles.input}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.passWrap}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Min 8 chars (letters & numbers)"
                placeholderTextColor="#737373"
                secureTextEntry={!showPass}
                style={styles.passInput}
              />
              <Pressable onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                {showPass ? <EyeOff size={18} color="#555" /> : <Eye size={18} color="#555" />}
              </Pressable>
            </View>
          </View>

          <Pressable onPress={handleAuth} disabled={busy} style={styles.submitBtn}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>
              {busy ? 'PLEASE WAIT...' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        {/* Header Avatar Box */}
        <View style={styles.heroBox}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFF', fontSize: 20, fontWeight: '900' }}>{user.name}</Text>
            <Text style={{ color: '#AAA', fontSize: 12 }}>{user.email}</Text>
          </View>
        </View>

        {/* Action Tile 1: My Orders */}
        <Pressable onPress={() => navigation.navigate('Orders')} style={styles.menuBtn}>
          <Package size={18} color="#163C30" />
          <Text style={{ flex: 1, fontWeight: '800', fontSize: 14, color: '#16171A' }}>
            My Orders &amp; Tracking
          </Text>
          <Text style={{ fontWeight: '800', color: '#163C30' }}>View →</Text>
        </Pressable>

        {/* Action Tile 2: Re-visit Brand Story & Onboarding */}
        <Pressable onPress={() => navigation.navigate('Onboarding')} style={styles.menuBtn}>
          <Sparkles size={18} color="#D4AF37" />
          <Text style={{ flex: 1, fontWeight: '800', fontSize: 14, color: '#16171A' }}>
            Brand Story &amp; Materials Tour
          </Text>
          <Text style={{ fontWeight: '800', color: '#163C30' }}>Tour →</Text>
        </Pressable>

        {/* Personal Details */}
        <View style={styles.cardLeft}>
          <Text style={styles.secTitle}>Personal Details</Text>
          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Full Name"
            placeholderTextColor="#737373"
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>Mobile Number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="10-Digit Mobile"
            placeholderTextColor="#737373"
            keyboardType="phone-pad"
            style={styles.input}
          />
          <Pressable onPress={handleSaveProfile} style={styles.submitBtn}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>SAVE DETAILS</Text>
          </Pressable>
        </View>

        {/* Saved Addresses (Synced with Website) */}
        <View style={styles.cardLeft}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color="#163C30" />
              <Text style={styles.secTitle}>Saved Addresses</Text>
            </View>
            <Pressable onPress={() => setShowAddrForm(!showAddrForm)} style={styles.addChip}>
              <Plus size={14} color="#16171A" />
              <Text style={{ fontSize: 11, fontWeight: '800', color: '#16171A' }}>Add</Text>
            </Pressable>
          </View>

          {showAddrForm && (
            <View style={{ gap: 8, marginTop: 8 }}>
              <TextInput
                value={newAddr.label}
                onChangeText={(t) => setNewAddr({ ...newAddr, label: t })}
                placeholder="Label (Home/Office)"
                placeholderTextColor="#737373"
                style={styles.input}
              />
              <TextInput
                value={newAddr.fullName}
                onChangeText={(t) => setNewAddr({ ...newAddr, fullName: t })}
                placeholder="Recipient Name"
                placeholderTextColor="#737373"
                style={styles.input}
              />
              <TextInput
                value={newAddr.phone}
                onChangeText={(t) => setNewAddr({ ...newAddr, phone: t })}
                placeholder="10-Digit Mobile"
                placeholderTextColor="#737373"
                keyboardType="phone-pad"
                style={styles.input}
              />
              <TextInput
                value={newAddr.addressLine}
                onChangeText={(t) => setNewAddr({ ...newAddr, addressLine: t })}
                placeholder="Address Line"
                placeholderTextColor="#737373"
                style={styles.input}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={newAddr.city}
                  onChangeText={(t) => setNewAddr({ ...newAddr, city: t })}
                  placeholder="City"
                  placeholderTextColor="#737373"
                  style={[styles.input, { flex: 1 }]}
                />
                <TextInput
                  value={newAddr.state}
                  onChangeText={(t) => setNewAddr({ ...newAddr, state: t })}
                  placeholder="State"
                  placeholderTextColor="#737373"
                  style={[styles.input, { flex: 1 }]}
                />
              </View>
              <TextInput
                value={newAddr.pincode}
                onChangeText={(t) => setNewAddr({ ...newAddr, pincode: t })}
                placeholder="6-Digit PIN"
                placeholderTextColor="#737373"
                keyboardType="number-pad"
                style={styles.input}
              />
              <Pressable onPress={handleAddAddress} style={styles.submitBtn}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>SAVE ADDRESS</Text>
              </Pressable>
            </View>
          )}

          {(user.addresses || []).map((a: any) => (
            <View key={a._id} style={styles.addrRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 12, color: '#16171A' }}>
                  {a.label} · {a.fullName}
                </Text>
                <Text style={{ fontSize: 11, color: '#666', marginTop: 2 }}>
                  {a.addressLine}, {a.city}, {a.state} - {a.pincode}
                </Text>
              </View>
              <Pressable onPress={() => handleDeleteAddress(a._id)}>
                <Trash2 size={16} color="#E11D48" />
              </Pressable>
            </View>
          ))}
        </View>

        {/* Sign Out */}
        <Pressable onPress={logout} style={styles.logoutBtn}>
          <Text style={{ color: '#DC2626', fontWeight: '800', fontSize: 12 }}>SIGN OUT</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  authWrap: { flex: 1, backgroundColor: '#F6F4EF', padding: 20, justifyContent: 'center' },
  container: { flex: 1, backgroundColor: '#F6F4EF' },
  card: { backgroundColor: '#FFF', borderRadius: 24, padding: 24, gap: 12, alignItems: 'center' },
  cardLeft: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 8 },
  heroBox: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#16171A', borderRadius: 22, padding: 18 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '900', color: '#16171A' },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ECE9E0',
  },
  secTitle: { fontSize: 15, fontWeight: '900', marginBottom: 4, color: '#16171A' },
  addChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F3F2EE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  addrRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#EEE', borderRadius: 12, padding: 10 },
  heading: { fontSize: 24, fontWeight: '900', color: '#16171A' },
  switchRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 99, padding: 4, width: '100%' },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 99, alignItems: 'center' },
  tabActive: { backgroundColor: '#16171A' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#555' },
  fieldGroup: { width: '100%', gap: 4 },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: '#555', textTransform: 'uppercase' },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    color: '#16171A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  passWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingLeft: 14,
    paddingRight: 8,
  },
  passInput: { flex: 1, color: '#16171A', paddingVertical: 11, fontSize: 14 },
  submitBtn: { width: '100%', backgroundColor: '#16171A', borderRadius: 99, paddingVertical: 13, alignItems: 'center', marginTop: 4 },
  logoutBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: 99, borderWidth: 1, borderColor: '#FECACA', backgroundColor: '#FFF' },
});