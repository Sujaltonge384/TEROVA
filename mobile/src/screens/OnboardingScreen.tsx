// mobile/src/screens/OnboardingScreen.tsx
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  TextInput,
  StyleSheet,
  Dimensions,
  Animated,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  Check,
  ShoppingBag,
} from 'lucide-react-native';
import { useStore } from '../context/StoreContext';
import { getProductImage, TEROVA_ICON } from '../utils/images';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }: any) {
  const { login, register, showToast } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
    setStep(nextStep);
  };

  const finishOnboarding = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    navigation.replace('MainTabs');
  };

  const handleAuthSubmit = async () => {
    setSubmitting(true);
    try {
      if (authMode === 'login') {
        await login(email, password);
      } else {
        if (!name.trim()) {
          showToast('Please enter your full name', 'error');
          setSubmitting(false);
          return;
        }
        await register(name, email, password);
      }
      await finishOnboarding();
    } catch (err: any) {
      showToast(err.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safe,
        {
          backgroundColor:
            step === 1 ? '#132617' : step === 2 ? '#1A3122' : step === 3 ? '#1D2921' : '#F7F5EE',
        },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {step > 1 && (
          <View style={styles.topNav}>
            {step === 4 ? (
              <Pressable onPress={() => goToStep(3)} style={styles.backBtn}>
                <Text style={styles.backText}>← Back</Text>
              </Pressable>
            ) : (
              <View style={styles.progressDots}>
                <View style={[styles.dot, step === 2 && styles.dotActive]} />
                <View style={[styles.dot, step === 3 && styles.dotActive]} />
                <View style={styles.dot} />
              </View>
            )}

            {step < 4 && (
              <Pressable onPress={finishOnboarding} style={styles.skipBtn}>
                <Text style={styles.skipText}>Skip</Text>
              </Pressable>
            )}
          </View>
        )}

        <Animated.View style={[{ flex: 1 }, { opacity: fadeAnim }]}>
          {/* SCREEN 1: TEROVA ATELIER SPLASH */}
          {step === 1 && (
            <View style={styles.screen1Wrap}>
              <View style={styles.glowRing}>
                <Image source={TEROVA_ICON} style={styles.brandIconBig} resizeMode="contain" />
              </View>

              <Text style={styles.s1Brand}>TEROVA</Text>
              <Text style={styles.s1Tagline}>Luxury · Conscious · Timeless</Text>

              <View style={styles.s1Pill}>
                <Sparkles size={13} color="#D4AF37" />
                <Text style={styles.s1PillText}>BOTANICAL BIO-LEATHER CARRY</Text>
              </View>

              <Pressable onPress={() => goToStep(2)} style={styles.s1StartBtn}>
                <Text style={styles.s1StartText}>ENTER THE ATELIER</Text>
                <ArrowRight size={16} color="#132617" />
              </Pressable>

              <Text style={styles.s1Footer}>Crafted for Conscious Modern Movement</Text>
            </View>
          )}

          {/* SCREEN 2: WHO WE ARE & THE MISSION */}
          {step === 2 && (
            <View style={styles.screen2Wrap}>
              <View style={styles.heroImgBox}>
                <Image
                  source={getProductImage('/images/backpack.png')}
                  style={styles.heroImg}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.contentCardDark}>
                <View style={styles.badgeRow}>
                  <View style={styles.pillGreen}>
                    <Text style={styles.pillGreenText}>THE TEROVA MISSION</Text>
                  </View>
                </View>

                <Text style={styles.s2Heading}>
                  Luxury Grown From Earth.{'\n'}
                  <Text style={styles.goldItalic}>Crafted to Outlast.</Text>
                </Text>

                <View style={styles.bulletList}>
                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#132617" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Zero Animal Hide:</Text> We craft modern carry
                      from regenerative botanical biomass—not synthetic PVC plastics.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#132617" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Circular Bio-Materials:</Text> Upcycled Nopal
                      cactus, apple pomace, pineapple leaf fibres, and corn composites.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#132617" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Verified Transparency:</Text> Full component-level
                      material disclosures on every piece.
                    </Text>
                  </View>
                </View>

                <Pressable onPress={() => goToStep(3)} style={styles.primaryBtnGold}>
                  <Text style={styles.primaryBtnGoldText}>CONTINUE</Text>
                  <ArrowRight size={16} color="#132617" />
                </Pressable>
              </View>
            </View>
          )}

          {/* SCREEN 3: WHAT WE DELIVER */}
          {step === 3 && (
            <View style={styles.screen2Wrap}>
              <View style={styles.heroImgBox}>
                <Image
                  source={getProductImage('/images/duffle.png')}
                  style={styles.heroImg}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.contentCardDark}>
                <View style={styles.badgeRow}>
                  <View style={styles.pillGreen}>
                    <Text style={styles.pillGreenText}>THE COLLECTION</Text>
                  </View>
                </View>

                <Text style={styles.s2Heading}>
                  Architectural Carry for{'\n'}
                  <Text style={styles.goldItalic}>Modern Movement.</Text>
                </Text>

                <View style={styles.bulletList}>
                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Trunks &amp; Weekenders:</Text> 42L cabin-tested
                      volumes built for 48-hour escapes.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Satchels &amp; Backpacks:</Text> Padded
                      shockproof 15&quot;–16&quot; laptop protection.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Wallets &amp; Small Goods:</Text> Ultra-slim
                      RFID-shielded everyday precision.
                    </Text>
                  </View>
                </View>

                <Pressable onPress={() => goToStep(4)} style={styles.primaryBtnGold}>
                  <Text style={styles.primaryBtnGoldText}>START SHOPPING</Text>
                  <ArrowRight size={16} color="#132617" />
                </Pressable>
              </View>
            </View>
          )}

          {/* SCREEN 4: GATEWAY TO SHOPPING */}
          {step === 4 && (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.screen4Wrap}
            >
              <View style={styles.s4Header}>
                <Image source={TEROVA_ICON} style={styles.s4MiniLogo} resizeMode="contain" />
                <Text style={styles.s4Title}>Conscious luxury starts here</Text>
                <Text style={styles.s4Sub}>
                  Sign in with your TEROVA website account to sync your cart, saved addresses, and
                  orders—or start exploring as a guest.
                </Text>
              </View>

              <View style={styles.authCard}>
                <View style={styles.authTabRow}>
                  <Pressable
                    onPress={() => setAuthMode('login')}
                    style={[styles.authTab, authMode === 'login' && styles.authTabActive]}
                  >
                    <Text style={[styles.authTabText, authMode === 'login' && { color: '#FFF' }]}>
                      Sign In
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAuthMode('register')}
                    style={[styles.authTab, authMode === 'register' && styles.authTabActive]}
                  >
                    <Text style={[styles.authTabText, authMode === 'register' && { color: '#FFF' }]}>
                      Register
                    </Text>
                  </Pressable>
                </View>

                {authMode === 'register' && (
                  <View style={styles.fieldBox}>
                    <Text style={styles.fieldLabel}>Full Name</Text>
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="e.g. Aarav Sharma"
                      placeholderTextColor="#737373"
                      style={styles.textInput}
                    />
                  </View>
                )}

                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Email Address</Text>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="name@example.com"
                    placeholderTextColor="#737373"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    style={styles.textInput}
                  />
                </View>

                <View style={styles.fieldBox}>
                  <Text style={styles.fieldLabel}>Password</Text>
                  <View style={styles.passInputWrap}>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Min 8 characters"
                      placeholderTextColor="#737373"
                      secureTextEntry={!showPass}
                      style={styles.passTextInput}
                    />
                    <Pressable onPress={() => setShowPass(!showPass)} style={{ padding: 6 }}>
                      {showPass ? <EyeOff size={18} color="#555" /> : <Eye size={18} color="#555" />}
                    </Pressable>
                  </View>
                </View>

                <Pressable onPress={handleAuthSubmit} disabled={submitting} style={styles.submitBtn}>
                  <Text style={styles.submitBtnText}>
                    {submitting
                      ? 'AUTHENTICATING...'
                      : authMode === 'login'
                      ? 'SIGN IN & SHOP'
                      : 'CREATE ACCOUNT & SHOP'}
                  </Text>
                </Pressable>

                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>OR EXPLORE FIRST</Text>
                  <View style={styles.orLine} />
                </View>

                <Pressable onPress={finishOnboarding} style={styles.guestBtn}>
                  <ShoppingBag size={16} color="#132617" />
                  <Text style={styles.guestBtnText}>CONTINUE AS GUEST →</Text>
                </Pressable>
              </View>

              <View style={styles.s4Footer}>
                <ShieldCheck size={14} color="#5A6344" />
                <Text style={styles.legalText}>
                  By continuing, you agree to TEROVA Terms of Sale, Privacy Notice, and Return Policy.
                </Text>
              </View>
            </ScrollView>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  progressDots: { flexDirection: 'row', gap: 6 },
  dot: { width: 22, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive: { backgroundColor: '#D4AF37' },
  skipBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  skipText: { color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: '700' },
  backBtn: { paddingVertical: 4 },
  backText: { color: '#132617', fontSize: 13, fontWeight: '800' },

  screen1Wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  glowRing: { width: 126, height: 126, borderRadius: 34, backgroundColor: 'rgba(212, 175, 55, 0.12)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(212, 175, 55, 0.4)', marginBottom: 26 },
  brandIconBig: { width: 96, height: 96, borderRadius: 24 },
  s1Brand: { color: '#F7F5EE', fontSize: 34, fontWeight: '900', letterSpacing: 9, textAlign: 'center' },
  s1Tagline: { color: '#D4AF37', fontSize: 11, fontWeight: '700', letterSpacing: 3, marginTop: 10, textTransform: 'uppercase' },
  s1Pill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(212, 175, 55, 0.35)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, marginTop: 28 },
  s1PillText: { color: '#F7F5EE', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  s1StartBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#D4AF37', paddingHorizontal: 28, paddingVertical: 15, borderRadius: 99, marginTop: 42 },
  s1StartText: { color: '#132617', fontSize: 12, fontWeight: '900', letterSpacing: 1.5 },
  s1Footer: { position: 'absolute', bottom: 24, color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '600' },

  screen2Wrap: { flex: 1, justifyContent: 'space-between' },
  heroImgBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10 },
  heroImg: { width: width * 0.72, height: height * 0.31 },
  contentCardDark: { backgroundColor: '#121512', borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingHorizontal: 24, paddingTop: 24, paddingBottom: 28, gap: 12 },
  badgeRow: { flexDirection: 'row' },
  pillGreen: { backgroundColor: '#132617', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#D4AF37' },
  pillGreenText: { color: '#D4AF37', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  s2Heading: { color: '#F7F5EE', fontSize: 24, fontWeight: '900', lineHeight: 30 },
  goldItalic: { color: '#D4AF37', fontStyle: 'italic', fontWeight: '400' },
  bulletList: { gap: 10, marginVertical: 6 },
  bulletItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkCircle: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#D4AF37', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  bulletEmoji: { fontSize: 16, marginTop: 1 },
  bulletText: { flex: 1, color: '#D1D5DB', fontSize: 12, lineHeight: 18 },
  boldText: { color: '#F7F5EE', fontWeight: '800' },
  primaryBtnGold: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#D4AF37', borderRadius: 99, paddingVertical: 15, marginTop: 6 },
  primaryBtnGoldText: { color: '#132617', fontSize: 12, fontWeight: '900', letterSpacing: 1 },

  screen4Wrap: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  s4Header: { alignItems: 'center', marginTop: 12, gap: 6 },
  s4MiniLogo: { width: 48, height: 48, borderRadius: 14, marginBottom: 4 },
  s4Title: { fontSize: 24, fontWeight: '900', color: '#132617', textAlign: 'center' },
  s4Sub: { fontSize: 12, color: '#555', textAlign: 'center', lineHeight: 18, paddingHorizontal: 12 },
  authCard: { backgroundColor: '#FFFFFF', borderRadius: 24, padding: 20, gap: 12, borderWidth: 1, borderColor: '#ECE9E0', elevation: 3 },
  authTabRow: { flexDirection: 'row', backgroundColor: '#F3F4F6', borderRadius: 99, padding: 3, marginBottom: 4 },
  authTab: { flex: 1, paddingVertical: 8, borderRadius: 99, alignItems: 'center' },
  authTabActive: { backgroundColor: '#132617' },
  authTabText: { fontSize: 12, fontWeight: '800', color: '#666' },
  fieldBox: { width: '100%', gap: 4 },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: '#555', textTransform: 'uppercase' },
  textInput: { width: '100%', borderWidth: 1, borderColor: '#D1D5DB', backgroundColor: '#FFFFFF', color: '#16171A', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 14 },
  passInputWrap: { flexDirection: 'row', alignItems: 'center', width: '100%', borderWidth: 1, borderColor: '#D1D5DB', backgroundColor: '#FFFFFF', borderRadius: 12, paddingLeft: 14, paddingRight: 8 },
  passTextInput: { flex: 1, color: '#16171A', paddingVertical: 10, fontSize: 14 },
  submitBtn: { width: '100%', backgroundColor: '#132617', borderRadius: 99, paddingVertical: 14, alignItems: 'center', marginTop: 4 },
  submitBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  orLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  orText: { fontSize: 10, fontWeight: '800', color: '#9CA3AF', letterSpacing: 1 },
  guestBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', backgroundColor: '#F7F5EE', borderWidth: 1, borderColor: '#132617', borderRadius: 99, paddingVertical: 13 },
  guestBtnText: { color: '#132617', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  s4Footer: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, marginTop: 6 },
  legalText: { flex: 1, fontSize: 11, color: '#777', lineHeight: 16 },
});


