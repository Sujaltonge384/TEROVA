// client/src/app/profile/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
  Shield,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Camera,
  Mail,
  Phone,
  User as UserIcon,
  Sparkles,
} from 'lucide-react';
import { apiFetch, apiUpload } from '@/services/api';
import { useStore } from '@/context/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function getInitials(name?: string): string {
  if (!name) return 'TRV';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ProfilePage() {
  const {
    user,
    wishlist,
    logout,
    refreshUser,
    setIsProfileOpen,
    showToast,
  } = useStore();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [addresses, setAddresses] = useState<any[]>([]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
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

  // Change Password State
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [changingPwd, setChangingPwd] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  // 2FA Setup State
  const [twoFaSetup, setTwoFaSetup] = useState<{ secret: string; otpauthUrl: string } | null>(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [disable2FaPwd, setDisable2FaPwd] = useState('');

  // Account Deletion State
  const [deletePwd, setDeletePwd] = useState('');
  const [deletingAcc, setDeletingAcc] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setPhone(user.phone || '');
    setAvatarUrl((user as any).avatarUrl || '');
    setAddresses(user.addresses || []);
  }, [user]);

  const handleAvatarUpload = async (file?: File) => {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiUpload('/admin/upload', fd);
      setAvatarUrl(res.url);

      await apiFetch('/user/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatarUrl: res.url }),
      });
      await refreshUser();
      showToast('Profile photo updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not upload photo', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      setAvatarUrl('');
      await apiFetch('/user/profile', {
        method: 'PUT',
        body: JSON.stringify({ avatarUrl: '' }),
      });
      await refreshUser();
      showToast('Profile photo removed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not remove photo', 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiFetch('/user/profile', {
        method: 'PUT',
        body: JSON.stringify({ name, phone, avatarUrl }),
      });
      await refreshUser();
      showToast('Profile details updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) return;
    setSendingReset(true);
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: user.email }),
      });
      showToast(`Password reset link sent to ${user.email}`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not send reset link', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ addresses: any[] }>('/user/addresses', {
        method: 'POST',
        body: JSON.stringify(newAddr),
      });
      setAddresses(res.addresses);
      setShowAddrForm(false);
      setNewAddr({
        label: 'Home',
        fullName: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        pincode: '',
      });
      await refreshUser();
      showToast('Address saved!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Invalid address details', 'error');
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      const res = await apiFetch<{ addresses: any[] }>(`/user/addresses/${addressId}`, {
        method: 'DELETE',
      });
      setAddresses(res.addresses);
      await refreshUser();
      showToast('Address removed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not remove address', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPwd(true);
    try {
      const res = await apiFetch<{ token?: string; message: string }>('/auth/change-password', {
        method: 'PUT',
        body: JSON.stringify(pwdForm),
      });
      if (res.token) localStorage.setItem('TRV_token', res.token);
      setPwdForm({ currentPassword: '', newPassword: '' });
      showToast(res.message || 'Password updated!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not update password', 'error');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleStart2FA = async () => {
    try {
      const res = await apiFetch<{ secret: string; otpauthUrl: string }>('/auth/2fa/setup', {
        method: 'POST',
      });
      setTwoFaSetup(res);
    } catch (err: any) {
      showToast(err.message || 'Could not start 2FA setup', 'error');
    }
  };

  const handleConfirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auth/2fa/enable', {
        method: 'POST',
        body: JSON.stringify({ code: twoFaCode }),
      });
      setTwoFaSetup(null);
      setTwoFaCode('');
      await refreshUser();
      showToast('2FA enabled on your account!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Invalid 6-digit code', 'error');
    }
  };

  const handleDisable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/auth/2fa/disable', {
        method: 'POST',
        body: JSON.stringify({ password: disable2FaPwd }),
      });
      setDisable2FaPwd('');
      await refreshUser();
      showToast('2FA disabled.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not disable 2FA', 'error');
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirm('Permanently erase your personal data and close this account?')) return;
    setDeletingAcc(true);
    try {
      await apiFetch('/user/me', {
        method: 'DELETE',
        body: JSON.stringify({ password: deletePwd }),
      });
      await logout();
      showToast('Account erased cleanly.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Could not delete account', 'error');
    } finally {
      setDeletingAcc(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#F7F5EE] text-[#1D2921]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 pt-28 pb-20 px-4 sm:px-6 md:px-12">
        {/* ============================================================== */}
        {/* LOGGED-OUT STATE (PHOTO 3) */}
        {/* ============================================================== */}
        {!user ? (
          <div className="mx-auto max-w-md rounded-3xl bg-white p-8 sm:p-10 text-center shadow-lg border border-black/10 space-y-6">
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <img
                src="/images/terova-icon.png"
                alt="TEROVA"
                className="h-20 w-20 rounded-2xl object-contain shadow-md border border-black/5"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#8C6D1F]">
                Member Concierge
              </span>
              <h1 className="mt-1 text-2xl sm:text-3xl font-black text-[#132617]">
                Your TEROVA Account
              </h1>
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed">
              Sign in or create an account to manage your plant-leather carry collection, track orders, and edit saved addresses.
            </p>
            <button
              onClick={() => setIsProfileOpen(true)}
              className="w-full rounded-full bg-[#132617] py-4 text-xs font-black uppercase tracking-widest text-[#F7F5EE] hover:opacity-95 shadow-md transition"
            >
              Sign In / Create Account
            </button>
          </div>
        ) : (
          /* ============================================================== */
          /* LOGGED-IN ACCOUNT DASHBOARD */
          /* ============================================================== */
          <div className="space-y-8">
            {/* Profile Header Hero Card */}
            <div className="flex flex-col gap-6 rounded-3xl bg-[#132617] p-6 sm:p-8 text-[#F7F5EE] sm:flex-row sm:items-center sm:justify-between shadow-xl">
              <div className="flex items-center gap-4 sm:gap-6">
                {/* Profile Photo / Avatar with Live Camera Upload */}
                <div className="relative group shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user.name}
                      className="h-20 w-20 sm:h-24 sm:w-24 rounded-2xl object-cover border-2 border-[#D4AF37] shadow-md"
                    />
                  ) : (
                    <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-[#0F2921] border-2 border-[#D4AF37] text-[#D4AF37] text-2xl sm:text-3xl font-black tracking-wider">
                      {getInitials(user.name)}
                    </div>
                  )}

                  <label
                    htmlFor="avatar-file-input"
                    className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#D4AF37] text-[#132617] shadow-md cursor-pointer hover:scale-110 transition"
                    title="Upload profile photo"
                  >
                    <Camera className="h-4 w-4" />
                    <input
                      id="avatar-file-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleAvatarUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#132617]">
                      {user.role}
                    </span>
                    {(user as any).staffDepartment && (
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-neutral-300">
                        {(user as any).staffDepartment}
                      </span>
                    )}
                  </div>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-black">{user.name}</h1>
                  <p className="text-xs sm:text-sm text-neutral-300 flex items-center gap-1.5 mt-0.5">
                    <Mail className="h-3.5 w-3.5 text-[#D4AF37]" /> {user.email}
                  </p>
                  {uploadingAvatar && (
                    <p className="text-[11px] text-[#D4AF37] mt-1 font-semibold animate-pulse">
                      Uploading new photo...
                    </p>
                  )}
                  {avatarUrl && !uploadingAvatar && (
                    <button
                      type="button"
                      onClick={handleRemoveAvatar}
                      className="text-[10px] text-neutral-400 hover:text-rose-400 underline mt-1 block"
                    >
                      Remove photo
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {(user.role === 'admin' || (user.role as string) === 'staff') && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-[#132617] hover:opacity-90 shadow-md"
                  >
                    <Shield className="h-4 w-4" /> Admin Console
                  </Link>
                )}
                {user.role === 'vendor' && (
                  <Link
                    href="/vendor"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/20"
                  >
                    Vendor Portal
                  </Link>
                )}
                <button
                  onClick={() => logout()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-white/10"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>

            {/* Quick Action Tiles */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Link
                href="/orders"
                className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-xs border border-black/10 hover:border-[#132617]/40 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7F5EE] text-[#132617]">
                    <Package className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-black text-base">My Orders &amp; Invoices</h2>
                    <p className="text-xs text-neutral-500">Track shipments &amp; download GST invoices</p>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#132617]">View →</span>
              </Link>

              <Link
                href="/collection"
                className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-xs border border-black/10 hover:border-[#132617]/40 transition"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                    <Heart className="h-6 w-6" />
                  </div>
                  <div>
                    <h2 className="font-black text-base">Saved Wishlist ({wishlist.length})</h2>
                    <p className="text-xs text-neutral-500">Pieces saved for your collection</p>
                  </div>
                </div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#132617]">Shop →</span>
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Personal Info Edit Form */}
              <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-black/10 space-y-4"
              >
                <div>
                  <h2 className="text-lg font-black text-[#132617]">Edit Profile Details</h2>
                  <p className="text-xs text-neutral-500">Update your recipient name and contact number.</p>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-500">
                    Full Name *
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-black/15 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#132617]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-500">
                    Mobile Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit Indian mobile (e.g. 9876543210)"
                      className="w-full rounded-xl border border-black/15 pl-10 pr-4 py-2.5 text-sm outline-none focus:border-[#132617]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-neutral-500">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      disabled
                      value={user.email}
                      className="w-full rounded-xl border border-black/10 bg-neutral-100 pl-10 pr-4 py-2.5 text-sm text-neutral-500 cursor-not-allowed"
                    />
                  </div>
                  <span className="text-[10px] text-neutral-400 mt-1 block">
                    Account email is locked for security.
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full rounded-full bg-[#132617] py-3 text-xs font-bold uppercase tracking-widest text-[#F7F5EE] hover:opacity-90 disabled:opacity-50 transition shadow-md"
                >
                  {savingProfile ? 'Saving...' : 'Save Profile Details'}
                </button>
              </form>

              {/* Saved Addresses */}
              <div className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-black/10 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-lg font-black text-[#132617]">
                      <MapPin className="h-5 w-5 text-[#5A6344]" /> Delivery Addresses
                    </h2>
                    <p className="text-xs text-neutral-500">Addresses auto-fill during 1-tap checkout.</p>
                  </div>
                  <button
                    onClick={() => setShowAddrForm(!showAddrForm)}
                    className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3.5 py-1.5 text-xs font-bold hover:bg-neutral-200"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add New
                  </button>
                </div>

                {showAddrForm && (
                  <form onSubmit={handleAddAddress} className="rounded-2xl bg-[#F7F5EE] p-4 space-y-3 border border-black/5">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        required
                        value={newAddr.label}
                        onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                        placeholder="Label (Home / Studio / Office)"
                        className="rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                      />
                      <input
                        required
                        value={newAddr.fullName}
                        onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                        placeholder="Recipient Full Name"
                        className="rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <input
                      required
                      value={newAddr.phone}
                      onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                      placeholder="10-Digit Mobile"
                      className="w-full rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                    />
                    <input
                      required
                      value={newAddr.addressLine}
                      onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })}
                      placeholder="House/Flat No., Building, Street"
                      className="w-full rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                    />
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        required
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        placeholder="City"
                        className="rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                      />
                      <input
                        required
                        value={newAddr.state}
                        onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                        placeholder="State"
                        className="rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                      />
                      <input
                        required
                        value={newAddr.pincode}
                        onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                        placeholder="6-Digit PIN"
                        className="rounded-xl bg-white border border-black/15 px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#132617] py-2.5 text-xs font-bold uppercase tracking-widest text-white"
                    >
                      Save Address
                    </button>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <p className="text-sm text-neutral-500 py-4 text-center">
                    No saved addresses yet. Add one for instant checkout.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="flex items-start justify-between rounded-2xl border border-black/10 p-4 text-sm bg-white"
                      >
                        <div>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E6EBE0] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#3F4D32]">
                            <CheckCircle2 className="h-3 w-3" /> {addr.label}
                          </span>
                          <p className="mt-1.5 font-bold">{addr.fullName} · {addr.phone}</p>
                          <p className="text-xs text-neutral-600">
                            {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteAddress(addr._id)}
                          aria-label="Delete address"
                          className="text-neutral-400 hover:text-rose-500 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Security: Change Password, 2FA & Account Erasure */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Change Password Form */}
              <form
                onSubmit={handleChangePassword}
                className="rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-black/10 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-lg font-black text-[#132617]">
                    <KeyRound className="h-5 w-5 text-[#132617]" /> Change Password
                  </h2>
                  <button
                    type="button"
                    onClick={handleSendResetEmail}
                    disabled={sendingReset}
                    className="text-[11px] font-semibold text-[#8C6D1F] hover:underline"
                  >
                    {sendingReset ? 'Sending...' : 'Email Reset Link'}
                  </button>
                </div>

                <input
                  type="password"
                  required
                  value={pwdForm.currentPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                  placeholder="Current password"
                  className="w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-[#132617]"
                />
                <input
                  type="password"
                  required
                  value={pwdForm.newPassword}
                  onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                  placeholder="New password (8+ chars, letters & numbers)"
                  className="w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm outline-none focus:border-[#132617]"
                />
                <button
                  type="submit"
                  disabled={changingPwd}
                  className="w-full rounded-full bg-[#132617] py-3 text-xs font-bold uppercase tracking-widest text-[#F7F5EE] hover:opacity-90 disabled:opacity-50 transition shadow-md"
                >
                  {changingPwd ? 'Updating...' : 'Update Password'}
                </button>
              </form>

              {/* 2FA Authenticator & DPDP Data Erasure */}
              <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-xs border border-black/10 space-y-4">
                <h2 className="flex items-center gap-2 text-lg font-black text-[#132617]">
                  <ShieldCheck className="h-5 w-5 text-[#132617]" /> Two-Factor Authentication (2FA)
                </h2>

                {user.twoFactorEnabled ? (
                  <form onSubmit={handleDisable2FA} className="space-y-3">
                    <p className="text-xs text-emerald-700 font-bold">
                      ✓ Authenticator 2FA is active on this account.
                    </p>
                    <input
                      type="password"
                      required
                      value={disable2FaPwd}
                      onChange={(e) => setDisable2FaPwd(e.target.value)}
                      placeholder="Enter password to disable 2FA"
                      className="w-full rounded-xl border border-black/15 px-4 py-2 text-sm outline-none focus:border-[#132617]"
                    />
                    <button
                      type="submit"
                      className="rounded-full border border-rose-300 px-5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      Disable 2FA
                    </button>
                  </form>
                ) : twoFaSetup ? (
                  <form onSubmit={handleConfirm2FA} className="space-y-3 text-xs">
                    <p className="text-neutral-600">
                      Add this setup key to Google Authenticator, Authy, or 1Password:
                    </p>
                    <p className="rounded-xl bg-[#F7F5EE] p-3 font-mono font-bold break-all select-all border border-black/10 text-center">
                      {twoFaSetup.secret}
                    </p>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={twoFaCode}
                      onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit code to activate"
                      className="w-full rounded-xl border border-black/15 px-4 py-2.5 text-sm font-mono tracking-[0.2em] text-center outline-none focus:border-[#132617]"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#132617] py-2.5 text-xs font-bold uppercase text-white shadow-md"
                    >
                      Verify &amp; Enable 2FA
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-neutral-600 leading-relaxed">
                      Protect your orders and account with a 6-digit Authenticator code required on every sign in.
                    </p>
                    <button
                      type="button"
                      onClick={handleStart2FA}
                      className="rounded-full bg-[#132617] px-6 py-2.5 text-xs font-bold uppercase tracking-widest text-[#F7F5EE] shadow-md hover:opacity-90 transition"
                    >
                      Set Up Authenticator 2FA
                    </button>
                  </div>
                )}

                {/* DPDP Act Data Erasure Section */}
                <form onSubmit={handleDeleteAccount} className="pt-4 border-t border-black/10 space-y-2.5">
                  <p className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                    Permanent Account &amp; Data Erasure (DPDP Act, 2023)
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    Irreversibly anonymizes your personal name, email, addresses, and login credentials.
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      required
                      value={deletePwd}
                      onChange={(e) => setDeletePwd(e.target.value)}
                      placeholder="Enter password to confirm"
                      className="flex-1 rounded-xl border border-rose-200 px-3.5 py-2 text-xs outline-none focus:border-rose-400"
                    />
                    <button
                      type="submit"
                      disabled={deletingAcc}
                      className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
                    >
                      {deletingAcc ? '...' : 'Erase Account'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}