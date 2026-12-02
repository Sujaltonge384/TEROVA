// mobile/src/screens/ProfileScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Package, MapPin, Plus, Trash2 } from 'lucide-react-native';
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
      await refreshUser();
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
          <Text style={{ fontSize: 12, color: '#666', textAlign: 'center' }}>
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
            <TextInput value={name} onChangeText={setName} placeholder="Full Name" style={styles.input} />
          )}
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" style={styles.input} />
          <TextInput value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry style={styles.input} />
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
        {/* Header Card */}
        <View style={styles.heroBox}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user.name)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFF', fontSize: 20, fontWeight: '900' }}>{user.name}</Text>
            <Text style={{ color: '#AAA', fontSize: 12 }}>{user.email}</Text>
          </View>
        </View>

        {/* My Orders Link */}
        <Pressable onPress={() => navigation.navigate('Orders')} style={styles.menuBtn}>
          <Package size={18} color="#163C30" />
          <Text style={{ flex: 1, fontWeight: '800', fontSize: 14 }}>My Orders &amp; Tracking</Text>
          <Text style={{ fontWeight: '800', color: '#163C30' }}>View →</Text>
        </Pressable>

        {/* Edit Name / Phone */}
        <View style={styles.cardLeft}>
          <Text style={styles.secTitle}>Personal Details</Text>
          <TextInput value={name} onChangeText={setName} placeholder="Full Name" style={styles.input} />
          <TextInput value={phone} onChangeText={setPhone} placeholder="10-Digit Mobile" keyboardType="phone-pad" style={styles.input} />
          <Pressable onPress={handleSaveProfile} style={styles.submitBtn}>
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>SAVE DETAILS</Text>
          </Pressable>
        </View>

        {/* Saved Addresses */}
        <View style={styles.cardLeft}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color="#163C30" />
              <Text style={styles.secTitle}>Saved Addresses</Text>
            </View>
            <Pressable onPress={() => setShowAddrForm(!showAddrForm)} style={styles.addChip}>
              <Plus size={14} color="#16171A" />
              <Text style={{ fontSize: 11, fontWeight: '800' }}>Add</Text>
            </Pressable>
          </View>

          {showAddrForm && (
            <View style={{ gap: 8, marginTop: 8 }}>
              <TextInput value={newAddr.label} onChangeText={(t) => setNewAddr({ ...newAddr, label: t })} placeholder="Label (Home/Office)" style={styles.input} />
              <TextInput value={newAddr.fullName} onChangeText={(t) => setNewAddr({ ...newAddr, fullName: t })} placeholder="Recipient Name" style={styles.input} />
              <TextInput value={newAddr.phone} onChangeText={(t) => setNewAddr({ ...newAddr, phone: t })} placeholder="10-Digit Mobile" keyboardType="phone-pad" style={styles.input} />
              <TextInput value={newAddr.addressLine} onChangeText={(t) => setNewAddr({ ...newAddr, addressLine: t })} placeholder="Address Line" style={styles.input} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput value={newAddr.city} onChangeText={(t) => setNewAddr({ ...newAddr, city: t })} placeholder="City" style={[styles.input, { flex: 1 }]} />
                <TextInput value={newAddr.state} onChangeText={(t) => setNewAddr({ ...newAddr, state: t })} placeholder="State" style={[styles.input, { flex: 1 }]} />
              </View>
              <TextInput value={newAddr.pincode} onChangeText={(t) => setNewAddr({ ...newAddr, pincode: t })} placeholder="6-Digit PIN" keyboardType="number-pad" style={styles.input} />
              <Pressable onPress={handleAddAddress} style={styles.submitBtn}>
                <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 12 }}>SAVE ADDRESS</Text>
              </Pressable>
            </View>
          )}

          {(user.addresses || []).map((a: any) => (
            <View key={a._id} style={styles.addrRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 12 }}>{a.label} · {a.fullName}</Text>
                <Text style={{ fontSize: 11, color: '#666' }}>{a.addressLine}, {a.city}, {a.state} - {a.pincode}</Text>
              </View>
              <Pressable onPress={() => handleDeleteAddress(a._id)}>
                <Trash2 size={16} color="#E11D48" />
              </Pressable>
            </View>
          ))}
        </View>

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
  cardLeft: { backgroundColor: '#FFF', borderRadius: 20, padding: 16, gap: 10 },
  heroBox: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#16171A', borderRadius: 22, padding: 18 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '900', color: '#16171A' },
  menuBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#FFF', borderRadius: 18, padding: 16 },
  secTitle: { fontSize: 15, fontWeight: '900' },
  addChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F3F2EE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  addrRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#EEE', borderRadius: 12, padding: 10 },
  heading: { fontSize: 24, fontWeight: '900' },
  switchRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 99, padding: 4, width: '100%' },
  tab: { flex: 1, paddingVertical: 8, borderRadius: 99, alignItems: 'center' },
  tabActive: { backgroundColor: '#16171A' },
  tabText: { fontSize: 12, fontWeight: '700', color: '#555' },
  input: { width: '100%', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13 },
  submitBtn: { width: '100%', backgroundColor: '#16171A', borderRadius: 99, paddingVertical: 13, alignItems: 'center' },
  logoutBtn: { alignItems: 'center', paddingVertical: 14, borderRadius: 99, borderWidth: 1, borderColor: '#FECACA', backgroundColor: '#FFF' },
});