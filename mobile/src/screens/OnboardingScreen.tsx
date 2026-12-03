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
  Leaf,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  Check,
  ShoppingBag,
} from 'lucide-react-native';
import { useStore } from '../context/StoreContext';
import { getProductImage } from '../utils/images';

const { width, height } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }: any) {
  const { login, register, showToast } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Screen 4 Auth State
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Smooth Step Fade Transition
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const goToStep = (nextStep: 1 | 2 | 3 | 4) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 160, useNativeDriver: true }),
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
            step === 1 ? '#16171A' : step === 2 ? '#163C30' : step === 3 ? '#162133' : '#F6F4EF',
        },
      ]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Top Header (Steps 2, 3, 4) */}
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
          {/* ============================================================== */}
          {/* SCREEN 1: GLOWING ATELIER SPLASH (Brand Identity) */}
          {/* ============================================================== */}
          {step === 1 && (
            <View style={styles.screen1Wrap}>
              <View style={styles.glowRing}>
                <View style={styles.logoBadge}>
                  <Leaf size={42} color="#D4AF37" />
                </View>
              </View>

              <Text style={styles.s1Brand}>VERDANT HIDE</Text>
              <Text style={styles.s1Tagline}>Atelier of Botanical Leather</Text>

              <View style={styles.s1Pill}>
                <Sparkles size={13} color="#D4AF37" />
                <Text style={styles.s1PillText}>PETA-APPROVED VEGAN · 100% ANIMAL FREE</Text>
              </View>

              <Pressable onPress={() => goToStep(2)} style={styles.s1StartBtn}>
                <Text style={styles.s1StartText}>ENTER THE ATELIER</Text>
                <ArrowRight size={16} color="#16171A" />
              </Pressable>

              <Text style={styles.s1Footer}>Crafted for Conscious Modern Movement</Text>
            </View>
          )}

          {/* ============================================================== */}
          {/* SCREEN 2: WHO WE ARE & OUR MISSION (The Purpose) */}
          {/* ============================================================== */}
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
                    <Text style={styles.pillGreenText}>THE MISSION</Text>
                  </View>
                </View>

                <Text style={styles.s2Heading}>
                  Luxury Grown From Earth.{'\n'}
                  <Text style={styles.goldItalic}>Crafted to Outlast.</Text>
                </Text>

                <View style={styles.bulletList}>
                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#163C30" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Zero Animal Hide. Zero PVC Plastic:</Text> We reject
                      petroleum plastics. We craft purely from regenerative botanical biomass.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#163C30" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Circular Bio-Farming:</Text> Upcycled Mexican
                      Nopal cactus, Italian apple pomace, and organic pineapple leaf fibres.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#163C30" />
                    </View>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>5-Year Craftsmanship Guarantee:</Text> Heavy-duty
                      stitching with solid antique brass hardware.
                    </Text>
                  </View>
                </View>

                <Pressable onPress={() => goToStep(3)} style={styles.primaryBtnGold}>
                  <Text style={styles.primaryBtnGoldText}>CONTINUE</Text>
                  <ArrowRight size={16} color="#16171A" />
                </Pressable>
              </View>
            </View>
          )}

          {/* ============================================================== */}
          {/* SCREEN 3: WHAT WE DELIVER (The Products & Materials) */}
          {/* ============================================================== */}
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
                  <View style={styles.pillNavy}>
                    <Text style={styles.pillNavyText}>THE COLLECTION</Text>
                  </View>
                </View>

                <Text style={styles.s2Heading}>
                  Architectural Carry for{'\n'}
                  <Text style={styles.goldItalic}>Modern Movement.</Text>
                </Text>

                <View style={styles.bulletList}>
                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletEmoji}>🧳</Text>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Trunks &amp; Weekenders:</Text> 42L cabin-tested
                      volumes built for 48-hour escapes.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletEmoji}>💼</Text>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Satchels &amp; Briefcases:</Text> Padded
                      shockproof 15&quot;–16&quot; laptop protection.
                    </Text>
                  </View>

                  <View style={styles.bulletItem}>
                    <Text style={styles.bulletEmoji}>👛</Text>
                    <Text style={styles.bulletText}>
                      <Text style={styles.boldText}>Wallets &amp; Small Goods:</Text> Ultra-slim
                      certified RFID-shielded pockets.
                    </Text>
                  </View>
                </View>

                <Pressable onPress={() => goToStep(4)} style={styles.primaryBtnGold}>
                  <Text style={styles.primaryBtnGoldText}>START SHOPPING</Text>
                  <ArrowRight size={16} color="#16171A" />
                </Pressable>
              </View>
            </View>
          )}

          {/* ============================================================== */}
          {/* SCREEN 4: GATEWAY TO SHOPPING (Fast Sign In + Guest Mode) */}
          {/* ============================================================== */}
          {step === 4 && (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.screen4Wrap}
            >
              <View style={styles.s4Header}>
                <View style={styles.s4MiniLogo}>
                  <Leaf size={18} color="#D4AF37" />
                </View>
                <Text style={styles.s4Title}>Conscious luxury starts here</Text>
                <Text style={styles.s4Sub}>
                  Sign in with your website account to sync your cart, saved addresses, and orders—or
                  start exploring immediately.
                </Text>
              </View>

              <View style={styles.authCard}>
                {/* Switcher Pill */}
                <View style={styles.authTabRow}>
                  <Pressable
                    onPress={() => setAuthMode('login')}
                    style={[styles.authTab, authMode === 'login' && styles.authTabActive]}
                  >
                    <Text
                      style={[
                        styles.authTabText,
                        authMode === 'login' && { color: '#FFF' },
                      ]}
                    >
                      Sign In
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setAuthMode('register')}
                    style={[styles.authTab, authMode === 'register' && styles.authTabActive]}
                  >
                    <Text
                      style={[
                        styles.authTabText,
                        authMode === 'register' && { color: '#FFF' },
                      ]}
                    >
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
                      placeholder="e.g. Sujal Tonge"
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

                {/* Primary Sign In Button */}
                <Pressable
                  onPress={handleAuthSubmit}
                  disabled={submitting}
                  style={styles.submitBtn}
                >
                  <Text style={styles.submitBtnText}>
                    {submitting
                      ? 'AUTHENTICATING...'
                      : authMode === 'login'
                      ? 'SIGN IN & SHOP'
                      : 'CREATE ACCOUNT & SHOP'}
                  </Text>
                </Pressable>

                {/* Or Divider */}
                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <Text style={styles.orText}>OR EXPLORE FIRST</Text>
                  <View style={styles.orLine} />
                </View>

                {/* 1-Tap Guest Access */}
                <Pressable onPress={finishOnboarding} style={styles.guestBtn}>
                  <ShoppingBag size={16} color="#16171A" />
                  <Text style={styles.guestBtnText}>CONTINUE AS GUEST →</Text>
                </Pressable>
              </View>

              {/* Bottom Trust & Legal */}
              <View style={styles.s4Footer}>
                <ShieldCheck size={14} color="#5A6344" />
                <Text style={styles.legalText}>
                  By continuing, you agree to our Terms of Sale, Privacy Notice, and 14-Day Return Policy.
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

  // Top Nav
  topNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  progressDots: { flexDirection: 'row', gap: 6 },
  dot: { width: 22, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive: { backgroundColor: '#D4AF37' },
  skipBtn: { paddingVertical: 4, paddingHorizontal: 8 },
  skipText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '700' },
  backBtn: { paddingVertical: 4 },
  backText: { color: '#16171A', fontSize: 13, fontWeight: '800' },

  // Screen 1: Splash
  screen1Wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  glowRing: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    marginBottom: 28,
  },
  logoBadge: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#0F2921',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#D4AF37',
  },
  s1Brand: {
    color: '#F5F2EB',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 6,
    textAlign: 'center',
  },
  s1Tagline: {
    color: '#D4AF37',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 2,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  s1Pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    marginTop: 28,
  },
  s1PillText: {
    color: '#F5F2EB',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  s1StartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D4AF37',
    paddingHorizontal: 28,
    paddingVertical: 15,
    borderRadius: 99,
    marginTop: 44,
  },
  s1StartText: {
    color: '#16171A',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  s1Footer: {
    position: 'absolute',
    bottom: 24,
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    fontWeight: '600',
  },

  // Screens 2 & 3: Mission & Products
  screen2Wrap: { flex: 1, justifyContent: 'space-between' },
  heroImgBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  heroImg: { width: width * 0.74, height: height * 0.32 },
  contentCardDark: {
    backgroundColor: '#121315',
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 28,
    gap: 12,
  },
  badgeRow: { flexDirection: 'row' },
  pillGreen: {
    backgroundColor: '#163C30',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  pillGreenText: { color: '#D4AF37', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  pillNavy: {
    backgroundColor: '#1E293B',
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  pillNavyText: { color: '#D4AF37', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  s2Heading: { color: '#F5F2EB', fontSize: 24, fontWeight: '900', lineHeight: 30 },
  goldItalic: { color: '#D4AF37', fontStyle: 'italic', fontWeight: '400' },
  bulletList: { gap: 10, marginVertical: 6 },
  bulletItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  bulletEmoji: { fontSize: 16, marginTop: 1 },
  bulletText: { flex: 1, color: '#D1D5DB', fontSize: 12, lineHeight: 18 },
  boldText: { color: '#F5F2EB', fontWeight: '800' },
  primaryBtnGold: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#D4AF37',
    borderRadius: 99,
    paddingVertical: 15,
    marginTop: 6,
  },
  primaryBtnGoldText: { color: '#16171A', fontSize: 12, fontWeight: '900', letterSpacing: 1 },

  // Screen 4: Gateway to Shopping
  screen4Wrap: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  s4Header: { alignItems: 'center', textAlign: 'center', marginTop: 12, gap: 6 },
  s4MiniLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#16171A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  s4Title: { fontSize: 24, fontWeight: '900', color: '#16171A', textAlign: 'center' },
  s4Sub: { fontSize: 12, color: '#555', textAlign: 'center', lineHeight: 18, paddingHorizontal: 12 },
  authCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#ECE9E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  authTabRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 99,
    padding: 3,
    marginBottom: 4,
  },
  authTab: { flex: 1, paddingVertical: 8, borderRadius: 99, alignItems: 'center' },
  authTabActive: { backgroundColor: '#16171A' },
  authTabText: { fontSize: 12, fontWeight: '800', color: '#666' },
  fieldBox: { width: '100%', gap: 4 },
  fieldLabel: { fontSize: 11, fontWeight: '800', color: '#555', textTransform: 'uppercase' },
  textInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
    color: '#16171A',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  passInputWrap: {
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
  passTextInput: { flex: 1, color: '#16171A', paddingVertical: 10, fontSize: 14 },
  submitBtn: {
    width: '100%',
    backgroundColor: '#16171A',
    borderRadius: 99,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 6 },
  orLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  orText: { fontSize: 10, fontWeight: '800', color: '#9CA3AF', letterSpacing: 1 },
  guestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    backgroundColor: '#F6F4EF',
    borderWidth: 1,
    borderColor: '#163C30',
    borderRadius: 99,
    paddingVertical: 13,
  },
  guestBtnText: { color: '#163C30', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  s4Footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 6,
  },
  legalText: { flex: 1, fontSize: 11, color: '#777', lineHeight: 16 },
});