// client/src/app/vendor/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Store,
  Package,
  Boxes,
  ShoppingCart,
  RotateCcw,
  Wallet,
  BarChart3,
  LifeBuoy,
  Settings,
  Plus,
  Trash2,
  Upload,
  Clock,
  CheckCircle2,
  X,
  Menu,
  ExternalLink,
  Download,
  IndianRupee,
  AlertTriangle,
  Edit3,
  Leaf,
} from 'lucide-react';
import { apiFetch } from '@/services/api';
import { useStore } from '@/context/StoreContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

type VendorTab =
  | 'dashboard'
  | 'store'
  | 'products'
  | 'inventory'
  | 'orders'
  | 'returns'
  | 'finance'
  | 'analytics'
  | 'support'
  | 'settings';

const THEME_PRESETS: Record<string, any> = {
  cognac: {
    label: 'Warm Cognac',
    bg: '#EFE1D3',
    text: '#2B1810',
    mutedText: '#6E4F40',
    accent: '#8C4A27',
    buttonBg: '#2B1810',
    buttonText: '#EFE1D3',
    isDark: false,
  },
  obsidian: {
    label: 'Obsidian Dark',
    bg: '#16171A',
    text: '#F5F2EB',
    mutedText: '#A8A59E',
    accent: '#D4AF37',
    buttonBg: '#F5F2EB',
    buttonText: '#16171A',
    isDark: true,
  },
  sage: {
    label: 'Sage Moss',
    bg: '#E2E8DA',
    text: '#1F2918',
    mutedText: '#4F5E45',
    accent: '#3F5230',
    buttonBg: '#1F2918',
    buttonText: '#E2E8DA',
    isDark: false,
  },
};

const VENDOR_TYPES = [
  'Plant-Based Leather Brand',
  'Bag Manufacturer',
  'Handcrafted Accessories Brand',
  'Sustainable Fashion Brand',
  'Independent Designer',
  'Wholesaler / Distributor',
];

const BRAND_CATEGORIES = [
  'Handbags',
  'Tote Bags',
  'Wallets',
  'Laptop Bags',
  'Sling Bags',
  'Backpacks',
  'Travel Bags',
  'Card Holders',
  'Belts',
  'Other Accessories',
];

const MATERIAL_TYPES = [
  'Cactus Leather',
  'Mushroom Leather',
  'Apple Leather',
  'Pineapple Leaf Fibre',
  'Grape-Based Leather',
  'Cork',
  'MIRUM',
  'Recycled / Bio-Based Alternative',
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu & Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab',
  'Rajasthan', 'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export default function VendorPortalPage() {
  const { user, setIsProfileOpen, showToast } = useStore();

  const [tab, setTab] = useState<VendorTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [vendorProfile, setVendorProfile] = useState<any>({});
  const [stats, setStats] = useState<any>({});
  const [analytics, setAnalytics] = useState<any>({});
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [returns, setReturns] = useState<any[]>([]);
  const [supportTickets, setSupportTickets] = useState<any[]>([]);

  const [prodFilter, setProdFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [orderFilter, setOrderFilter] = useState<string>('ALL');

  // Apply Form
  const [applying, setApplying] = useState(false);
  const [applyStep, setApplyStep] = useState<1 | 2 | 3>(1);
  const [docUploading, setDocUploading] = useState<string | null>(null);
  const [sameAsBusinessAddr, setSameAsBusinessAddr] = useState(true);
  const [applyForm, setApplyForm] = useState({
    // Step 1
    businessName: '',
    storeName: '',
    vendorType: 'Plant-Based Leather Brand',
    ownerName: user?.name || '',
    businessEmail: user?.email || '',
    contactPhone: '',
    businessAddress: '',
    city: '',
    state: 'Maharashtra',
    pincode: '',
    country: 'India',
    websiteUrl: '',
    instagramUrl: '',
    // Step 2
    brandLogo: '',
    description: '',
    categories: [] as string[],
    manufacturingType: 'In-house Manufacturing',
    materialTypes: [] as string[],
    materialComposition: '',
    materialSupplier: '',
    materialCertUrl: '',
    // Step 3
    registrationType: 'Sole Proprietorship',
    panNumber: '',
    panDocUrl: '',
    gstRegistered: false,
    gstin: '',
    gstDocUrl: '',
    warehouseAddress: '',
    dispatchTime: '1–2 Business Days',
    acceptsReturns: true,
    agreedTerms: false,
  });

  const toggleMulti = (field: 'categories' | 'materialTypes', val: string) => {
    setApplyForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(val)
        ? prev[field].filter((x) => x !== val)
        : [...prev[field], val],
    }));
  };

  const handleOnboardingUpload = async (field: string, file?: File) => {
    if (!file) return;
    setDocUploading(field);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const token = localStorage.getItem('TRV_token');
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBase}/vendor/upload-doc`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.message || 'Upload failed');
      setApplyForm((prev) => ({ ...prev, [field]: data.url }));
      showToast('Document uploaded!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Upload failed (you can paste a URL instead)', 'error');
    } finally {
      setDocUploading(null);
    }
  };

  const handleNextStep = () => {
    if (applyStep === 1) {
      if (!applyForm.businessName || !applyForm.storeName || !applyForm.ownerName || !applyForm.businessEmail) {
        return showToast('Please fill Business Name, Brand Name, Owner & Email.', 'error');
      }
      if (!/^[6-9]\d{9}$/.test(applyForm.contactPhone)) {
        return showToast('Enter a valid 10-digit Indian mobile number.', 'error');
      }
      if (!applyForm.businessAddress || !applyForm.city || !/^\d{6}$/.test(applyForm.pincode)) {
        return showToast('Enter complete address, city, and 6-digit PIN code.', 'error');
      }
      setApplyStep(2);
    } else if (applyStep === 2) {
      if (!applyForm.description || applyForm.categories.length === 0) {
        return showToast('Add brand description and select at least 1 category.', 'error');
      }
      if (applyForm.materialTypes.length === 0 || applyForm.materialComposition.length < 10) {
        return showToast('Select materials and disclose actual composition (including backing/coating).', 'error');
      }
      setApplyStep(3);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(applyForm.panNumber.toUpperCase().trim())) {
      return showToast('Enter a valid 10-char PAN (e.g. ABCDE1234F).', 'error');
    }
    if (applyForm.gstRegistered && applyForm.gstin.trim().length !== 15) {
      return showToast('Enter a valid 15-character GSTIN.', 'error');
    }
    if (!applyForm.agreedTerms) {
      return showToast('Please confirm material truthfulness and seller terms.', 'error');
    }

    setApplying(true);
    try {
      await apiFetch('/vendor/apply', {
        method: 'POST',
        body: JSON.stringify({
          ...applyForm,
          warehouseAddress: sameAsBusinessAddr
            ? applyForm.businessAddress
            : applyForm.warehouseAddress,
        }),
      });
      showToast('Application submitted for Super Admin review!', 'success');
      window.location.reload();
    } catch (err: any) {
      showToast(err.message || 'Application failed', 'error');
    } finally {
      setApplying(false);
    }
  };

  // Add/Edit Product Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [prodForm, setProdForm] = useState<any>({
    name: '',
    category: 'handbags',
    material: 'Cactus Bio-Leather Composite',
    materialOrigin: 'Certified Botanical Supplier',
    tagline: '',
    description: '',
    dimensions: '35 cm × 28 cm × 12 cm',
    careInstructions: 'Wipe with a soft damp cotton cloth.',
    price: 3999,
    colorName: 'Saddle Cognac',
    colorHex: '#8C4A27',
    imageUrl: '/images/briefcase.png',
    sku: 'VND-001',
    stock: 15,
    presetKey: 'cognac',
  });

  // Support Ticket Form
  const [ticketForm, setTicketForm] = useState({ topic: 'Other', orderNumber: '', message: '' });

  const loadVendorData = async () => {
    setLoading(true);
    try {
      const res = await apiFetch<any>('/vendor/dashboard');
      setVendorProfile(res.vendorProfile || {});
      setStats(res.stats || {});
      setAnalytics(res.analytics || {});
      setProducts(res.products || []);
      setOrders(res.orders || []);
      setReturns(res.returns || []);
      setSupportTickets(res.supportTickets || []);
    } catch {
      // Handled by role/status screens
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'vendor' && user.vendorProfile?.status === 'approved') {
      loadVendorData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleImageUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const token = localStorage.getItem('TRV_token');
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBase}/vendor/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.message || 'Upload failed');
      setProdForm({ ...prodForm, imageUrl: data.url });
      showToast('Image uploaded to Cloudinary!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setProdForm({
      name: '',
      category: 'handbags',
      material: 'Cactus Bio-Leather Composite',
      materialOrigin: 'Certified Botanical Supplier',
      tagline: '',
      description: '',
      dimensions: '35 cm × 28 cm × 12 cm',
      careInstructions: 'Wipe with a soft damp cotton cloth.',
      price: 3999,
      colorName: 'Saddle Cognac',
      colorHex: '#8C4A27',
      imageUrl: '/images/briefcase.png',
      sku: `VND-${Date.now().toString().slice(-4)}`,
      stock: 15,
      presetKey: 'cognac',
    });
    setModalOpen(true);
  };

  const openEditModal = (p: any) => {
    const v = p.variants?.[0] || {};
    setEditingId(p._id);
    setProdForm({
      name: p.name,
      category: p.category,
      material: p.material,
      materialOrigin: p.materialOrigin || '',
      tagline: p.tagline || '',
      description: p.description,
      dimensions: p.dimensions,
      careInstructions: p.careInstructions,
      price: p.price,
      colorName: v.colorName || 'Default',
      colorHex: v.colorHex || '#8C4A27',
      imageUrl: v.imageUrl || '/images/briefcase.png',
      sku: v.sku || 'VND-001',
      stock: v.stock ?? 10,
      presetKey: 'cognac',
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const catLabels: Record<string, string> = {
        backpacks: 'Backpacks',
        'travel-bags': 'Travel Bags',
        handbags: 'Handbags & Satchels',
        wallets: 'Wallets',
        accessories: 'Accessories',
      };
      const payload = {
        name: prodForm.name,
        slug: editingId
          ? undefined
          : `${prodForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`,
        category: prodForm.category,
        categoryLabel: catLabels[prodForm.category] || 'Accessories',
        material: prodForm.material,
        materialOrigin: prodForm.materialOrigin,
        tagline: prodForm.tagline || prodForm.description.slice(0, 70),
        description: prodForm.description,
        dimensions: prodForm.dimensions,
        careInstructions: prodForm.careInstructions,
        price: Number(prodForm.price),
        specs: ['Plant-Derived Exterior', 'Crafted by Verified Partner'],
        variants: [
          {
            colorName: prodForm.colorName,
            variantTitle: prodForm.name,
            variantNote: prodForm.description,
            colorHex: prodForm.colorHex,
            imageUrl: prodForm.imageUrl,
            sku: prodForm.sku,
            stock: Number(prodForm.stock),
            theme: THEME_PRESETS[prodForm.presetKey] || THEME_PRESETS.cognac,
          },
        ],
      };

      if (editingId) {
        await apiFetch(`/vendor/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated!', 'success');
      } else {
        await apiFetch('/vendor/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Product submitted for Super Admin approval!', 'success');
      }
      setModalOpen(false);
      loadVendorData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save product', 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Delete your product?')) return;
    await apiFetch(`/vendor/products/${id}`, { method: 'DELETE' });
    showToast('Product deleted.', 'info');
    loadVendorData();
  };

  const handleAdjustStock = async (productId: string, variantId: string, newStock: number) => {
    try {
      await apiFetch('/vendor/inventory', {
        method: 'PATCH',
        body: JSON.stringify({ productId, variantId, newStock }),
      });
      showToast(`Stock updated to ${newStock}`, 'success');
      loadVendorData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateOrderItem = async (
    orderId: string,
    itemId: string,
    itemStatus: string,
    trackingNumber?: string
  ) => {
    try {
      await apiFetch(`/vendor/orders/${orderId}/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ itemStatus, trackingNumber }),
      });
      showToast(`Order item marked ${itemStatus}`, 'success');
      loadVendorData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleSaveStoreSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/vendor/store', {
        method: 'PUT',
        body: JSON.stringify(vendorProfile),
      });
      showToast('Store & Bank settings saved!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRaiseTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ ticket: any }>('/vendor/support', {
        method: 'POST',
        body: JSON.stringify(ticketForm),
      });
      setSupportTickets([res.ticket, ...supportTickets]);
      setTicketForm({ topic: 'Other', orderNumber: '', message: '' });
      showToast(`Ticket ${res.ticket.caseNumber} sent to Marketplace Team!`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const exportPayoutCSV = () => {
    const header = 'OrderNumber,Customer,GrossAmount,CommissionPct,NetPayout\n';
    const rate = stats.commissionRate || 15;
    const rows = orders
      .map((o) => {
        const fee = Math.round((o.vendorSubtotal * rate) / 100);
        return `${o.orderNumber},"${o.customerName}",${o.vendorSubtotal},${rate}%,${o.vendorSubtotal - fee}`;
      })
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vendor-payout-statement.csv';
    a.click();
  };

  // 1. Not Logged In
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
        <Navbar />
        <main className="mx-auto max-w-lg flex-1 pt-32 pb-20 px-6 text-center space-y-5">
          <Store className="mx-auto h-12 w-12 text-[#163C30]" />
          <h1 className="text-3xl font-black">Partner &amp; Vendor Portal</h1>
          <p className="text-sm text-neutral-600">
            Sell your plant-based leather bags, wallets, and accessories on our marketplace. Sign in or register first to apply.
          </p>
          <button
            onClick={() => setIsProfileOpen(true)}
            className="rounded-full bg-[#163C30] px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-white"
          >
            Sign In / Register to Apply
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  // 2. Customer Applying to Become a Vendor
  if (user.role === 'customer' || user.vendorProfile?.status === 'none') {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl flex-1 pt-28 pb-20 px-4 sm:px-6">
          <form onSubmit={handleApply} className="rounded-3xl bg-white p-6 sm:p-10 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/10 pb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5A6344]">
                  Partner Onboarding · Step {applyStep} of 3
                </p>
                <h1 className="mt-1 text-2xl sm:text-3xl font-black">
                  {applyStep === 1 && 'Business & Contact Info'}
                  {applyStep === 2 && 'Brand & Material Disclosure'}
                  {applyStep === 3 && 'Legal KYC & Fulfilment'}
                </h1>
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map((s) => (
                  <span
                    key={s}
                    className={`h-2.5 w-10 rounded-full transition ${
                      s <= applyStep ? 'bg-[#163C30]' : 'bg-neutral-200'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: BUSINESS & CONTACT */}
            {applyStep === 1 && (
              <div className="space-y-4 text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Legal Business Name *</label>
                    <input
                      required
                      value={applyForm.businessName}
                      onChange={(e) => setApplyForm({ ...applyForm, businessName: e.target.value })}
                      placeholder="e.g. Terra Craft Exports Pvt Ltd"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Public Brand / Store Name *</label>
                    <input
                      required
                      value={applyForm.storeName}
                      onChange={(e) => setApplyForm({ ...applyForm, storeName: e.target.value })}
                      placeholder="e.g. Terra Craft Studio"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Vendor Type *</label>
                    <select
                      value={applyForm.vendorType}
                      onChange={(e) => setApplyForm({ ...applyForm, vendorType: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3 py-2.5"
                    >
                      {VENDOR_TYPES.map((vt) => (
                        <option key={vt} value={vt}>{vt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Owner / Contact Person *</label>
                    <input
                      required
                      value={applyForm.ownerName}
                      onChange={(e) => setApplyForm({ ...applyForm, ownerName: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Business Email *</label>
                    <input
                      type="email"
                      required
                      value={applyForm.businessEmail}
                      onChange={(e) => setApplyForm({ ...applyForm, businessEmail: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Mobile Number (10-digit) *</label>
                    <input
                      required
                      value={applyForm.contactPhone}
                      onChange={(e) => setApplyForm({ ...applyForm, contactPhone: e.target.value })}
                      placeholder="9876543210"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500">Registered Business Address *</label>
                  <textarea
                    rows={2}
                    required
                    value={applyForm.businessAddress}
                    onChange={(e) => setApplyForm({ ...applyForm, businessAddress: e.target.value })}
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                  <input
                    required
                    value={applyForm.city}
                    onChange={(e) => setApplyForm({ ...applyForm, city: e.target.value })}
                    placeholder="City *"
                    className="rounded-xl border px-3.5 py-2.5"
                  />
                  <select
                    value={applyForm.state}
                    onChange={(e) => setApplyForm({ ...applyForm, state: e.target.value })}
                    className="rounded-xl border px-3 py-2.5"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <input
                    required
                    value={applyForm.pincode}
                    onChange={(e) => setApplyForm({ ...applyForm, pincode: e.target.value })}
                    placeholder="PIN Code *"
                    className="rounded-xl border px-3.5 py-2.5"
                  />
                  <input
                    value={applyForm.country}
                    disabled
                    className="rounded-xl border bg-neutral-50 px-3.5 py-2.5 text-neutral-500"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    type="url"
                    value={applyForm.websiteUrl}
                    onChange={(e) => setApplyForm({ ...applyForm, websiteUrl: e.target.value })}
                    placeholder="Website URL (optional)"
                    className="rounded-xl border px-3.5 py-2.5"
                  />
                  <input
                    value={applyForm.instagramUrl}
                    onChange={(e) => setApplyForm({ ...applyForm, instagramUrl: e.target.value })}
                    placeholder="Instagram Handle / URL (optional)"
                    className="rounded-xl border px-3.5 py-2.5"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                >
                  Continue to Brand &amp; Materials →
                </button>
              </div>
            )}

            {/* STEP 2: BRAND PROFILE & PLANT-BASED MATERIAL DISCLOSURE */}
            {applyStep === 2 && (
              <div className="space-y-5 text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-center">
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-neutral-500">Brand Logo URL (or Upload)</label>
                    <input
                      value={applyForm.brandLogo}
                      onChange={(e) => setApplyForm({ ...applyForm, brandLogo: e.target.value })}
                      placeholder="https://... (optional)"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                  <label className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-dashed border-black/30 py-2.5 text-xs font-bold cursor-pointer hover:bg-neutral-50">
                    <Upload className="h-4 w-4" />
                    {docUploading === 'brandLogo' ? 'Uploading...' : 'Upload Logo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleOnboardingUpload('brandLogo', e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500">Brand Description *</label>
                  <textarea
                    rows={2}
                    required
                    value={applyForm.description}
                    onChange={(e) => setApplyForm({ ...applyForm, description: e.target.value })}
                    placeholder="Describe your brand philosophy and craftsmanship..."
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500 block mb-2">
                    Categories You Sell *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {BRAND_CATEGORIES.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => toggleMulti('categories', c)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                          applyForm.categories.includes(c)
                            ? 'bg-[#163C30] text-white border-[#163C30]'
                            : 'bg-white text-neutral-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Manufacturing Type *</label>
                    <select
                      value={applyForm.manufacturingType}
                      onChange={(e) => setApplyForm({ ...applyForm, manufacturingType: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3 py-2.5"
                    >
                      {[
                        'In-house Manufacturing',
                        'Third-Party Manufacturing',
                        'Handcrafted',
                        'Sourced / Resold',
                        'Made-to-Order',
                      ].map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Material Supplier / Mill *</label>
                    <input
                      required
                      value={applyForm.materialSupplier}
                      onChange={(e) => setApplyForm({ ...applyForm, materialSupplier: e.target.value })}
                      placeholder="e.g. Desserto / Ananas Anam / In-house"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500 block mb-2">
                    Plant-Based / Bio Materials Used *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {MATERIAL_TYPES.map((m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => toggleMulti('materialTypes', m)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                          applyForm.materialTypes.includes(m)
                            ? 'bg-[#5A6344] text-white border-[#5A6344]'
                            : 'bg-white text-neutral-700'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-500">
                    Actual Material Composition Disclosure (Anti-Greenwashing) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={applyForm.materialComposition}
                    onChange={(e) => setApplyForm({ ...applyForm, materialComposition: e.target.value })}
                    placeholder="Disclose exterior %, synthetic backing/PU coating if any, lining & hardware honestly (e.g. 65% cactus bio-resin + 35% recycled polyester backing, organic cotton lining)."
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6F4EF] p-4">
                  <div className="text-xs">
                    <p className="font-bold">Material Spec Sheet / Certificate (PDF or Image)</p>
                    <p className="text-neutral-500">
                      {applyForm.materialCertUrl ? 'Uploaded ✓' : 'Optional now, required before claims go live'}
                    </p>
                  </div>
                  <label className="rounded-full bg-white border px-4 py-2 text-xs font-bold cursor-pointer">
                    {docUploading === 'materialCertUrl' ? 'Uploading...' : 'Upload PDF / Image'}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => handleOnboardingUpload('materialCertUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setApplyStep(1)}
                    className="w-1/3 rounded-full border border-black/20 py-3.5 text-xs font-bold uppercase"
                  >
                    ← Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextStep}
                    className="flex-1 rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                  >
                    Continue to Legal &amp; Shipping →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: LEGAL VERIFICATION & FULFILMENT */}
            {applyStep === 3 && (
              <div className="space-y-5 text-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-bold text-neutral-500">Business Registration Type *</label>
                    <select
                      value={applyForm.registrationType}
                      onChange={(e) => setApplyForm({ ...applyForm, registrationType: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3 py-2.5"
                    >
                      {['Sole Proprietorship', 'Partnership', 'LLP', 'Private Limited', 'Individual'].map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-500">PAN Number *</label>
                    <input
                      required
                      maxLength={10}
                      value={applyForm.panNumber}
                      onChange={(e) =>
                        setApplyForm({ ...applyForm, panNumber: e.target.value.toUpperCase() })
                      }
                      placeholder="ABCDE1234F"
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5 uppercase font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F6F4EF] p-4">
                  <div className="text-xs">
                    <p className="font-bold">PAN Card Copy (PDF / Image)</p>
                    <p className="text-neutral-500">{applyForm.panDocUrl ? 'Uploaded ✓' : 'Optional for fast verification'}</p>
                  </div>
                  <label className="rounded-full bg-white border px-4 py-2 text-xs font-bold cursor-pointer">
                    {docUploading === 'panDocUrl' ? 'Uploading...' : 'Upload PAN'}
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => handleOnboardingUpload('panDocUrl', e.target.files?.[0])}
                    />
                  </label>
                </div>

                {/* Conditional GST */}
                <div className="rounded-2xl border p-4 space-y-3">
                  <label className="flex items-center justify-between cursor-pointer font-bold">
                    <span>Is your business GST Registered?</span>
                    <input
                      type="checkbox"
                      checked={applyForm.gstRegistered}
                      onChange={(e) => setApplyForm({ ...applyForm, gstRegistered: e.target.checked })}
                      className="h-4 w-4"
                    />
                  </label>
                  {applyForm.gstRegistered && (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2">
                      <input
                        required
                        maxLength={15}
                        value={applyForm.gstin}
                        onChange={(e) =>
                          setApplyForm({ ...applyForm, gstin: e.target.value.toUpperCase() })
                        }
                        placeholder="15-Digit GSTIN *"
                        className="rounded-xl border px-3.5 py-2.5 font-mono uppercase"
                      />
                      <label className="flex items-center justify-center rounded-xl border border-dashed py-2.5 text-xs font-bold cursor-pointer">
                        {docUploading === 'gstDocUrl'
                          ? 'Uploading...'
                          : applyForm.gstDocUrl
                          ? 'GST Cert Uploaded ✓'
                          : 'Upload GST Certificate'}
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => handleOnboardingUpload('gstDocUrl', e.target.files?.[0])}
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Dispatch & Returns */}
                <div className="space-y-3">
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sameAsBusinessAddr}
                      onChange={(e) => setSameAsBusinessAddr(e.target.checked)}
                    />
                    Warehouse / Dispatch address is same as Business Address
                  </label>
                  {!sameAsBusinessAddr && (
                    <textarea
                      rows={2}
                      required
                      value={applyForm.warehouseAddress}
                      onChange={(e) => setApplyForm({ ...applyForm, warehouseAddress: e.target.value })}
                      placeholder="Enter Warehouse / Dispatch Address *"
                      className="w-full rounded-xl border px-3.5 py-2.5"
                    />
                  )}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold text-neutral-500">Average Dispatch Time</label>
                      <select
                        value={applyForm.dispatchTime}
                        onChange={(e) => setApplyForm({ ...applyForm, dispatchTime: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3 py-2.5"
                      >
                        <option value="1–2 Business Days">1–2 Business Days</option>
                        <option value="3–5 Business Days">3–5 Business Days</option>
                        <option value="Made-to-Order (7–14 Days)">Made-to-Order (7–14 Days)</option>
                      </select>
                    </div>
                    <label className="mt-5 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyForm.acceptsReturns}
                        onChange={(e) => setApplyForm({ ...applyForm, acceptsReturns: e.target.checked })}
                      />
                      Accepts 14-Day Returns / Exchanges
                    </label>
                  </div>
                </div>

                <label className="flex items-start gap-2 text-xs text-neutral-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyForm.agreedTerms}
                    onChange={(e) => setApplyForm({ ...applyForm, agreedTerms: e.target.checked })}
                    className="mt-0.5"
                  />
                  <span>
                    I confirm all material composition disclosures and business details are accurate. Bank payout details will be added after approval.
                  </span>
                </label>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setApplyStep(2)}
                    className="w-1/3 rounded-full border border-black/20 py-3.5 text-xs font-bold uppercase"
                  >
                    ← Back
                  </button>
                  <button
                    type="submit"
                    disabled={applying}
                    className="flex-1 rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                  >
                    {applying ? 'Submitting...' : 'Submit Vendor Application'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </main>
        <Footer />
      </div>
    );
  }

  // 3. Pending or Suspended
  if (user.role === 'vendor' && user.vendorProfile?.status !== 'approved') {
    return (
      <div className="min-h-screen flex flex-col justify-between bg-[#F6F4EF] text-[#16171A]">
        <Navbar />
        <main className="mx-auto max-w-lg flex-1 pt-36 pb-20 px-6 text-center space-y-4">
          <Clock className="mx-auto h-12 w-12 text-amber-600" />
          <h1 className="text-2xl font-black">
            Store Status: {user.vendorProfile?.status?.toUpperCase()}
          </h1>
          <p className="text-sm text-neutral-600">
            Your brand <strong>{user.vendorProfile?.storeName}</strong> is currently{' '}
            <strong>{user.vendorProfile?.status}</strong>. Once Super Admin approves your store in{' '}
            <code>/admin</code>, your full Seller Dashboard unlocks automatically.
          </p>
          <Link href="/" className="inline-block text-xs font-bold underline">
            ← Back to Storefront
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const navGroups: { group: string; items: { id: VendorTab; label: string; icon: any; badge?: number }[] }[] = [
    {
      group: 'Overview',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      ],
    },
    {
      group: 'My Store',
      items: [{ id: 'store', label: 'Store & Brand Profile', icon: Store }],
    },
    {
      group: 'Product & Stock',
      items: [
        { id: 'products', label: 'Product Management', icon: Package, badge: stats.pendingProducts || 0 },
        { id: 'inventory', label: 'Inventory & Alerts', icon: Boxes, badge: stats.lowStockCount || 0 },
      ],
    },
    {
      group: 'Orders & Returns',
      items: [
        { id: 'orders', label: 'Order Management', icon: ShoppingCart, badge: stats.newOrdersCount || 0 },
        { id: 'returns', label: 'Returns & Refunds', icon: RotateCcw, badge: stats.openReturns || 0 },
      ],
    },
    {
      group: 'Finance & Support',
      items: [
        { id: 'finance', label: 'Finance & Payouts', icon: Wallet },
        { id: 'support', label: 'Help & Tickets', icon: LifeBuoy },
        { id: 'settings', label: 'Bank & Settings', icon: Settings },
      ],
    },
  ];

  const filteredProducts = products.filter((p) =>
    prodFilter === 'all' ? true : p.approvalStatus === prodFilter
  );

  const filteredOrders = orders.filter((ord) =>
    orderFilter === 'ALL' ? true : ord.items.some((i: any) => i.itemStatus === orderFilter)
  );

  return (
    <div className="min-h-screen flex bg-[#F5F6F8] text-[#16171A]">
      {/* VENDOR GROUPED SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-black/10 flex flex-col justify-between p-5 transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#163C30] text-[#D4AF37]">
                <Leaf className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-black truncate">{vendorProfile.storeName || 'Seller Store'}</p>
                <p className="text-[10px] font-bold text-emerald-700 uppercase">Verified Vendor</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-4 overflow-y-auto pr-1 flex-1">
            {navGroups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <p className="px-3 text-[10px] font-black uppercase tracking-widest text-neutral-400">
                  {grp.group}
                </p>
                {grp.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      tab === item.id
                        ? 'bg-[#163C30] text-white shadow-xs'
                        : 'text-neutral-600 hover:bg-neutral-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-black">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-black/10 pt-4 mt-4 space-y-2">
          <Link
            href="/collection"
            className="flex items-center justify-center gap-2 rounded-xl border border-black/15 py-2.5 text-xs font-bold hover:bg-neutral-50"
          >
            View Marketplace <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      {/* MAIN VENDOR WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 backdrop-blur-md border-b border-black/10 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg border">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg md:text-2xl font-black">
              {vendorProfile.storeName || user.name} — Seller Panel
            </h1>
          </div>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-4 py-2.5 text-xs font-bold text-white"
          >
            <Plus className="h-4 w-4" /> Add New Product
          </button>
        </header>

        <main className="flex-1 p-5 md:p-8 space-y-8">
          {loading ? (
            <p className="text-sm text-neutral-500">Loading your seller dashboard...</p>
          ) : (
            <>
              {/* 1. DASHBOARD OVERVIEW */}
              {tab === 'dashboard' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Gross Sales</p>
                      <p className="mt-2 text-3xl font-black flex items-center gap-1">
                        <IndianRupee className="h-5 w-5" />{(stats.grossSales || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Net Earnings (After {stats.commissionRate || 15}% Fee)
                      </p>
                      <p className="mt-2 text-3xl font-black text-emerald-700">
                        ₹{(stats.netPayout || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">My Listings</p>
                      <p className="mt-2 text-3xl font-black">{stats.approvedProducts || 0} Live</p>
                      <p className="mt-1 text-xs text-amber-700 font-semibold">
                        {stats.pendingProducts || 0} pending · {stats.rejectedProducts || 0} rejected
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <div className="flex justify-between items-center text-xs font-bold uppercase text-neutral-400">
                        <span>Action Alerts</span>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                      </div>
                      <p className="mt-2 text-3xl font-black">{stats.newOrdersCount || 0} New Orders</p>
                      <p className="mt-1 text-xs text-neutral-500">{stats.lowStockCount || 0} low-stock SKUs</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/5">
                      <h2 className="text-base font-extrabold mb-4">Recent Orders</h2>
                      {orders.length === 0 ? (
                        <p className="text-sm text-neutral-500 py-8 text-center">No customer orders yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {orders.slice(0, 5).map((o) => (
                            <div key={o._id} className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                              <div>
                                <p className="font-mono font-bold">{o.orderNumber}</p>
                                <p className="text-xs text-neutral-500">{o.customerName} · {o.city}</p>
                              </div>
                              <p className="font-bold">₹{o.vendorSubtotal.toLocaleString('en-IN')}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/5 space-y-3">
                      <h2 className="text-base font-extrabold">Store Health</h2>
                      <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                        <span>Delivered Items</span>
                        <strong>{stats.deliveredCount || 0}</strong>
                      </div>
                      <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                        <span>Sold-Out Variants</span>
                        <strong className="text-rose-600">{stats.soldOutCount || 0}</strong>
                      </div>
                      <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                        <span>Open Return Requests</span>
                        <strong>{stats.openReturns || 0}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. MY STORE PROFILE */}
              {tab === 'store' && (
                <form
                  onSubmit={handleSaveStoreSettings}
                  className="max-w-2xl rounded-2xl bg-white p-6 md:p-8 border border-black/10 space-y-5"
                >
                  <h2 className="text-xl font-black">Store Profile &amp; Brand Information</h2>
                  <div>
                    <label className="text-xs font-bold uppercase text-neutral-500">Brand / Store Name</label>
                    <input
                      value={vendorProfile.storeName || ''}
                      onChange={(e) => setVendorProfile({ ...vendorProfile, storeName: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase text-neutral-500">Brand Story &amp; Material Focus</label>
                    <textarea
                      rows={4}
                      value={vendorProfile.description || ''}
                      onChange={(e) => setVendorProfile({ ...vendorProfile, description: e.target.value })}
                      className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">GSTIN</label>
                      <input
                        value={vendorProfile.gstin || ''}
                        onChange={(e) => setVendorProfile({ ...vendorProfile, gstin: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Business Contact Phone</label>
                      <input
                        value={vendorProfile.contactPhone || ''}
                        onChange={(e) => setVendorProfile({ ...vendorProfile, contactPhone: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <button type="submit" className="rounded-full bg-[#163C30] px-7 py-3 text-xs font-bold uppercase text-white">
                    Save Store Profile
                  </button>
                </form>
              )}

              {/* 3. PRODUCT MANAGEMENT */}
              {tab === 'products' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'approved', 'pending', 'rejected'] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setProdFilter(f)}
                          className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${
                            prodFilter === f ? 'bg-[#163C30] text-white' : 'bg-white border'
                          }`}
                        >
                          {f === 'all' ? `All (${products.length})` : f}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={openAddModal}
                      className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" /> Add Product
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {filteredProducts.length === 0 ? (
                      <p className="text-sm text-neutral-500">No products in this status.</p>
                    ) : (
                      filteredProducts.map((p) => (
                        <div key={p._id} className="rounded-2xl bg-white p-5 border border-black/10 flex gap-4 items-center">
                          <img
                            src={p.variants?.[0]?.imageUrl || '/images/backpack.png'}
                            alt={p.name}
                            className="h-20 w-20 rounded-xl bg-[#F6F4EF] object-contain p-2"
                          />
                          <div className="flex-1 min-w-0">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                p.approvalStatus === 'approved'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : p.approvalStatus === 'rejected'
                                  ? 'bg-rose-100 text-rose-700'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {p.approvalStatus}
                            </span>
                            <h3 className="mt-1 font-bold truncate">{p.name}</h3>
                            <p className="text-sm font-black">₹{p.price.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-neutral-500">
                              Stock: {p.variants?.[0]?.stock ?? 0} · {p.material}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button onClick={() => openEditModal(p)} className="text-[#163C30] p-1.5">
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button onClick={() => handleDeleteProduct(p._id)} className="text-rose-500 p-1.5">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 4. INVENTORY & LOW STOCK ALERTS */}
              {tab === 'inventory' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">Inventory &amp; Low-Stock Alerts</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b text-xs uppercase text-neutral-500">
                        <tr>
                          <th className="py-3">SKU</th>
                          <th>Product &amp; Colour</th>
                          <th>Stock State</th>
                          <th>Update Stock</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.flatMap((p) =>
                          (p.variants || []).map((v: any) => (
                            <tr key={v._id} className="border-b last:border-0">
                              <td className="py-3 font-mono text-xs font-bold">{v.sku}</td>
                              <td>
                                <p className="font-bold">{p.name}</p>
                                <p className="text-xs text-neutral-500">{v.colorName}</p>
                              </td>
                              <td>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                    v.stock === 0
                                      ? 'bg-rose-100 text-rose-700'
                                      : v.stock <= 5
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-emerald-100 text-emerald-800'
                                  }`}
                                >
                                  {v.stock === 0 ? 'Sold Out' : `${v.stock} units`}
                                </span>
                              </td>
                              <td>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="number"
                                    min={0}
                                    defaultValue={v.stock}
                                    onBlur={(e) => {
                                      const val = Number(e.target.value);
                                      if (val !== v.stock) handleAdjustStock(p._id, v._id, val);
                                    }}
                                    className="w-20 rounded-lg border px-2 py-1 text-xs font-bold"
                                  />
                                  <button
                                    onClick={() => handleAdjustStock(p._id, v._id, v.stock + 10)}
                                    className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-bold"
                                  >
                                    +10
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. 6-STAGE ORDER MANAGEMENT */}
              {tab === 'orders' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {['ALL', 'Placed', 'Processing', 'Ready to Ship', 'Shipped', 'Delivered', 'Cancelled'].map(
                      (st) => (
                        <button
                          key={st}
                          onClick={() => setOrderFilter(st)}
                          className={`rounded-full px-4 py-2 text-xs font-bold ${
                            orderFilter === st ? 'bg-[#163C30] text-white' : 'bg-white border'
                          }`}
                        >
                          {st === 'Placed' ? 'New Orders' : st}
                        </button>
                      )
                    )}
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center text-sm text-neutral-500 border">
                      No orders matching this stage.
                    </div>
                  ) : (
                    filteredOrders.map((ord) => (
                      <div key={ord._id} className="rounded-2xl bg-white p-5 border border-black/10 space-y-3">
                        <div className="flex flex-wrap justify-between text-xs border-b pb-2">
                          <span className="font-mono font-black">{ord.orderNumber}</span>
                          <span>
                            Ship to: <strong>{ord.customerName}</strong> ({ord.city} - {ord.pincode}) · {ord.paymentMethod}
                          </span>
                        </div>
                        {ord.items.map((item: any) => (
                          <div key={item._id} className="flex flex-wrap items-center justify-between gap-3 text-sm">
                            <div>
                              <p className="font-bold">
                                {item.name} ({item.colorName}) × {item.quantity}
                              </p>
                              <p className="text-xs text-neutral-500">
                                ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                defaultValue={item.trackingNumber || ''}
                                onBlur={(e) =>
                                  handleUpdateOrderItem(ord._id, item._id, item.itemStatus, e.target.value)
                                }
                                placeholder="Tracking / AWB #"
                                className="rounded-lg border px-2.5 py-1.5 text-xs w-36"
                              />
                              <select
                                value={item.itemStatus || 'Placed'}
                                onChange={(e) =>
                                  handleUpdateOrderItem(ord._id, item._id, e.target.value, item.trackingNumber)
                                }
                                className="rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                              >
                                {['Placed', 'Processing', 'Ready to Ship', 'Shipped', 'Delivered', 'Cancelled'].map(
                                  (s) => (
                                    <option key={s} value={s}>{s}</option>
                                  )
                                )}
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 6. RETURNS & REFUNDS */}
              {tab === 'returns' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">Customer Returns &amp; Cancellations ({returns.length})</h2>
                  {returns.length === 0 ? (
                    <p className="text-sm text-neutral-500 py-8 text-center">No return requests for your store yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {returns.map((r) => (
                        <div key={r._id} className="rounded-xl border p-4 text-sm space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="font-mono">{r.rmaNumber} · Order {r.orderNumber}</span>
                            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-800">{r.status}</span>
                          </div>
                          <p className="text-xs text-neutral-600">{r.type}: {r.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* 7. FINANCE & PAYOUTS */}
              {tab === 'finance' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Gross Sales</p>
                      <p className="mt-2 text-3xl font-black">₹{(stats.grossSales || 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Marketplace Fee ({stats.commissionRate || 15}%)
                      </p>
                      <p className="mt-2 text-3xl font-black text-rose-600">
                        −₹{(stats.platformFee || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Net Payout Receivable</p>
                      <p className="mt-2 text-3xl font-black text-emerald-700">
                        ₹{(stats.netPayout || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-lg font-black">Order-by-Order Payout Statement</h2>
                      <button
                        onClick={exportPayoutCSV}
                        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-4 py-2 text-xs font-bold"
                      >
                        <Download className="h-3.5 w-3.5" /> Download Statement CSV
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs uppercase text-neutral-500">
                          <tr>
                            <th className="py-3">Order #</th>
                            <th>Gross</th>
                            <th>Commission ({stats.commissionRate || 15}%)</th>
                            <th>Net Payout</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((o) => {
                            const fee = Math.round((o.vendorSubtotal * (stats.commissionRate || 15)) / 100);
                            return (
                              <tr key={o._id} className="border-b last:border-0">
                                <td className="py-3 font-mono font-bold">{o.orderNumber}</td>
                                <td>₹{o.vendorSubtotal.toLocaleString('en-IN')}</td>
                                <td className="text-rose-600">−₹{fee.toLocaleString('en-IN')}</td>
                                <td className="font-black text-emerald-700">
                                  ₹{(o.vendorSubtotal - fee).toLocaleString('en-IN')}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* 8. VENDOR ANALYTICS */}
              {tab === 'analytics' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/5">
                    <h2 className="text-base font-extrabold mb-6">Your 7-Day Revenue Trend</h2>
                    <div className="flex items-end justify-between gap-3 h-52 pt-4 border-b pb-2">
                      {(analytics.dailyTrend || []).map((d: any) => {
                        const maxRev = Math.max(
                          1,
                          ...(analytics.dailyTrend || []).map((x: any) => x.revenue)
                        );
                        const hPct = Math.max(6, Math.round((d.revenue / maxRev) * 100));
                        return (
                          <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                            <div style={{ height: `${hPct}%` }} className="w-full max-w-[40px] rounded-t-xl bg-[#163C30]" />
                            <span className="text-[11px] font-semibold text-neutral-500">{d.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/5 space-y-3">
                    <h2 className="text-base font-extrabold">Best-Selling Products (AOV: ₹{stats.aov || 0})</h2>
                    {(analytics.topProducts || []).length === 0 ? (
                      <p className="text-xs text-neutral-500">No sales recorded yet.</p>
                    ) : (
                      analytics.topProducts.map((tp: any) => (
                        <div key={tp.name} className="flex items-center gap-3 rounded-xl bg-[#F8F9FA] p-3">
                          <img src={tp.imageUrl} alt={tp.name} className="h-10 w-10 rounded-lg object-contain bg-white" />
                          <div className="flex-1">
                            <p className="text-sm font-bold">{tp.name}</p>
                            <p className="text-xs text-neutral-500">{tp.units} sold</p>
                          </div>
                          <p className="text-sm font-black">₹{tp.revenue.toLocaleString('en-IN')}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 9. HELP & TICKETS TO MARKETPLACE TEAM */}
              {tab === 'support' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleRaiseTicket}
                    className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/10 space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-black">Contact Marketplace Team</h2>
                    <select
                      value={ticketForm.topic}
                      onChange={(e) => setTicketForm({ ...ticketForm, topic: e.target.value })}
                      className="w-full rounded-xl border px-3 py-2.5 text-sm"
                    >
                      {['Order Status', 'Return / Exchange', 'Material Query', 'Other'].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                    <input
                      value={ticketForm.orderNumber}
                      onChange={(e) => setTicketForm({ ...ticketForm, orderNumber: e.target.value })}
                      placeholder="Order # (optional)"
                      className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                    <textarea
                      required
                      rows={4}
                      value={ticketForm.message}
                      onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })}
                      placeholder="Describe your question or payout/listing request..."
                      className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                    <button type="submit" className="w-full rounded-full bg-[#163C30] py-3 text-xs font-bold uppercase text-white">
                      Raise Ticket
                    </button>
                  </form>

                  <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/10 space-y-3">
                    <h2 className="text-lg font-black">Your Raised Tickets ({supportTickets.length})</h2>
                    {supportTickets.length === 0 ? (
                      <p className="text-sm text-neutral-500">No tickets submitted yet.</p>
                    ) : (
                      supportTickets.map((t) => (
                        <div key={t._id} className="rounded-xl border p-4 text-sm space-y-1">
                          <div className="flex justify-between font-bold">
                            <span className="font-mono">{t.caseNumber}</span>
                            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs">{t.status}</span>
                          </div>
                          <p className="text-xs text-neutral-600">{t.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* 10. BANK DETAILS, SHIPPING & NOTIFICATIONS */}
              {tab === 'settings' && (
                <form
                  onSubmit={handleSaveStoreSettings}
                  className="max-w-3xl rounded-2xl bg-white p-6 md:p-8 border border-black/10 space-y-6"
                >
                  <h2 className="text-xl font-black">Bank Details, Shipping &amp; Notifications</h2>

                  <div className="space-y-3">
                    <h3 className="text-sm font-extrabold">Bank &amp; Payout Account</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <input
                        value={vendorProfile.bankDetails?.accountHolder || ''}
                        onChange={(e) =>
                          setVendorProfile({
                            ...vendorProfile,
                            bankDetails: { ...vendorProfile.bankDetails, accountHolder: e.target.value },
                          })
                        }
                        placeholder="Account Holder Name"
                        className="rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={vendorProfile.bankDetails?.accountNumber || ''}
                        onChange={(e) =>
                          setVendorProfile({
                            ...vendorProfile,
                            bankDetails: { ...vendorProfile.bankDetails, accountNumber: e.target.value },
                          })
                        }
                        placeholder="Bank Account Number"
                        className="rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={vendorProfile.bankDetails?.ifsc || ''}
                        onChange={(e) =>
                          setVendorProfile({
                            ...vendorProfile,
                            bankDetails: { ...vendorProfile.bankDetails, ifsc: e.target.value.toUpperCase() },
                          })
                        }
                        placeholder="IFSC Code"
                        className="rounded-xl border px-3.5 py-2.5 text-sm uppercase"
                      />
                      <input
                        value={vendorProfile.bankDetails?.upiId || ''}
                        onChange={(e) =>
                          setVendorProfile({
                            ...vendorProfile,
                            bankDetails: { ...vendorProfile.bankDetails, upiId: e.target.value },
                          })
                        }
                        placeholder="Business UPI ID"
                        className="rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 border-t pt-4">
                    <h3 className="text-sm font-extrabold">Shipping &amp; Notifications</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-bold text-neutral-500">Dispatch SLA (Days)</label>
                        <input
                          type="number"
                          value={vendorProfile.shippingSettings?.dispatchDays ?? 2}
                          onChange={(e) =>
                            setVendorProfile({
                              ...vendorProfile,
                              shippingSettings: {
                                ...vendorProfile.shippingSettings,
                                dispatchDays: Number(e.target.value),
                              },
                            })
                          }
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-neutral-500">Free Shipping Above (₹)</label>
                        <input
                          type="number"
                          value={vendorProfile.shippingSettings?.freeShippingAbove ?? 999}
                          onChange={(e) =>
                            setVendorProfile({
                              ...vendorProfile,
                              shippingSettings: {
                                ...vendorProfile.shippingSettings,
                                freeShippingAbove: Number(e.target.value),
                              },
                            })
                          }
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <label className="flex items-center gap-2 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={vendorProfile.notifications?.emailOnOrder ?? true}
                        onChange={(e) =>
                          setVendorProfile({
                            ...vendorProfile,
                            notifications: { ...vendorProfile.notifications, emailOnOrder: e.target.checked },
                          })
                        }
                      />
                      Email me on every new customer order
                    </label>
                  </div>

                  <button type="submit" className="rounded-full bg-[#163C30] px-8 py-3.5 text-xs font-bold uppercase text-white">
                    Save All Settings
                  </button>
                </form>
              )}
            </>
          )}
        </main>
      </div>

      {/* ADD / EDIT VENDOR PRODUCT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black">{editingId ? 'Edit Product' : 'List New Product'}</h2>
              <button onClick={() => setModalOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-sm">
              <input
                required
                value={prodForm.name}
                onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                placeholder="Product Name"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={prodForm.category}
                  onChange={(e) => setProdForm({ ...prodForm, category: e.target.value })}
                  className="rounded-xl border px-3 py-2.5"
                >
                  <option value="backpacks">Backpacks</option>
                  <option value="travel-bags">Travel Bags</option>
                  <option value="handbags">Handbags &amp; Satchels</option>
                  <option value="wallets">Wallets</option>
                  <option value="accessories">Accessories</option>
                </select>
                <input
                  required
                  value={prodForm.material}
                  onChange={(e) => setProdForm({ ...prodForm, material: e.target.value })}
                  placeholder="Material (e.g. Cactus Bio-Leather)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <textarea
                required
                rows={3}
                value={prodForm.description}
                onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                placeholder="Product Description & Material Composition"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="number"
                  required
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                  placeholder="Price (₹)"
                  className="rounded-xl border px-3 py-2.5"
                />
                <input
                  type="number"
                  required
                  value={prodForm.stock}
                  onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                  placeholder="Stock"
                  className="rounded-xl border px-3 py-2.5"
                />
                <input
                  required
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value })}
                  placeholder="SKU"
                  className="rounded-xl border px-3 py-2.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={prodForm.colorName}
                  onChange={(e) => setProdForm({ ...prodForm, colorName: e.target.value })}
                  placeholder="Colour Name"
                  className="rounded-xl border px-3 py-2.5"
                />
                <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2.5 text-xs font-bold cursor-pointer">
                  <Upload className="h-4 w-4" />
                  {uploading ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload(e.target.files?.[0])}
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingId ? 'Save Changes' : 'Submit for Super Admin Approval'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}