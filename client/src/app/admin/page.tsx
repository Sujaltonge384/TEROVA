// client/src/app/admin/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Plus,
  Trash2,
  ExternalLink,
  Download,
  Edit3,
  X,
  Leaf,
  Menu,
  AlertTriangle,
  IndianRupee,
  BarChart3,
  Tag,
  LifeBuoy,
  Upload,
  Store,
  CheckCircle2,
  Boxes,
  RotateCcw,
  CreditCard,
  History,
  UserCog,
  Eye,
  FileText,
  Globe,
  Shield,
  BookOpen,
  Briefcase,
  ClipboardList,
  Handshake,
  HelpCircle,
  LayoutTemplate,
  MessageSquareQuote,
} from 'lucide-react';
import { apiFetch } from '@/services/api';
import { useStore } from '@/context/StoreContext';
import WebsiteCmsManager, { CmsTab } from '@/components/admin/WebsiteCmsManager';

type Tab =
  | 'overview'
  | 'analytics'
  | 'vendors'
  | 'transactions'
  | 'catalog'
  | 'inventory'
  | 'orders'
  | 'returns'
  | 'coupons'
  | 'support'
  | 'customers'
  | 'staff'
  | 'audit'
  | 'logins'
  | 'settings'
  | CmsTab;

const THEME_PRESETS: Record<string, any> = {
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
  navy: {
    label: 'Midnight Slate',
    bg: '#162133',
    text: '#F4EFE6',
    mutedText: '#9DB0C9',
    accent: '#D6A066',
    buttonBg: '#D6A066',
    buttonText: '#162133',
    isDark: true,
  },
};

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  category: 'backpacks',
  categoryLabel: 'Backpacks',
  material: 'Cactus Bio-Leather Composite',
  materialOrigin: 'Zacatecas Nopal Farms, Mexico',
  tagline: '',
  description: '',
  careInstructions: 'Wipe gently with a damp soft cotton cloth.',
  dimensions: '40 cm × 30 cm × 14 cm',
  price: 4999,
  specsText: 'Fits 15" Laptop, Brass Hardware, Water-Resistant',
  componentBreakdown: {
    exterior: 'Plant-derived bio-leather composite (supplier-attributed)',
    backing: 'Recycled polyester / organic cotton textile backing',
    lining: '100% organic cotton twill',
    hardware: 'Brushed zinc-alloy brass finish & recycled zippers',
  },
  featuredInShowcase: false,
  displayOrder: 9,
  isActive: true,
  variants: [
    {
      colorName: 'Obsidian Black',
      variantTitle: '',
      variantNote: '',
      colorHex: '#1A1B1E',
      imageUrl: '/images/backpack.png',
      sku: 'TRV-NEW-01',
      stock: 15,
      presetKey: 'obsidian',
      theme: THEME_PRESETS.obsidian,
    },
  ],
};

export default function AdminDashboard() {
  const { user, setIsProfileOpen, showToast } = useStore();

  const [tab, setTab] = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState<any>({});
  const [analytics, setAnalytics] = useState<any>({});
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [cmsData, setCmsData] = useState<{
    siteContent: any;
    articles: any[];
    careers: any[];
    applications: any[];
    partners: any[];
    testimonials: any[];
    faqs: any[];
  }>({
    siteContent: null,
    articles: [],
    careers: [],
    applications: [],
    partners: [],
    testimonials: [],
    faqs: [],
  });

  const [staffList, setStaffList] = useState<any[]>([]);
  const [vendorPayouts, setVendorPayouts] = useState<any[]>([]);
  const [payoutsSettled, setPayoutsSettled] = useState<any[]>([]);
  const [payoutTarget, setPayoutTarget] = useState<any | null>(null);
  const [payoutForm, setPayoutForm] = useState({
    amount: '',
    utrNumber: '',
    note: '',
  });
  const [recordingPayout, setRecordingPayout] = useState(false);
  const [returnsList, setReturnsList] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loginLogs, setLoginLogs] = useState<any[]>([]);
  const [loginSummary, setLoginSummary] = useState<any>({});
  const [loginFilter, setLoginFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');
  const [staffForm, setStaffForm] = useState({
    email: '',
    role: 'staff',
    staffDepartment: 'Operations',
  });

  const [orderFilter, setOrderFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Review Vendor Application Modal State
  const [inspectingVendor, setInspectingVendor] = useState<any | null>(null);
  const [inspectCommission, setInspectCommission] = useState<number>(15);

  // Product Add/Edit Modal State
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<any>(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  // New Coupon Form State
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    discountType: 'PERCENT',
    value: 10,
    minOrderAmount: 1999,
    maxDiscount: 1500,
    applicableCategory: 'all',
    usageLimit: 500,
    startsAt: '2026-11-27',
    expiresAt: '2027-12-31',
  });

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, st, cp, sp, lg, cms, nl] = await Promise.all([
        apiFetch<any>('/admin/overview'),
        apiFetch<any>('/admin/settings'),
        apiFetch<any>('/coupons').catch(() => ({ coupons: [] })),
        apiFetch<any>('/support').catch(() => ({ tickets: [] })),
        apiFetch<any>('/admin/login-activity').catch(() => ({ logs: [], summary: {} })),
        apiFetch<any>('/cms/admin/overview').catch(() => ({})),
        apiFetch<any>('/newsletter').catch(() => ({ subscribers: [] })),
      ]);
      setStats(ov.stats || {});
      setAnalytics(ov.analytics || {});
      setOrders(ov.orders || []);
      setProducts(ov.products || []);
      setCustomers(ov.customers || []);
      setVendors(ov.vendors || []);
      setStaffList(ov.staff || []);
      setVendorPayouts(ov.vendorPayouts || []);
      setPayoutsSettled(ov.payoutsSettled || []);
      setReturnsList(ov.returns || []);
      setAuditLogs(ov.auditLogs || []);
      setSettings(st.config || {});
      setCoupons(cp.coupons || []);
      setTickets(sp.tickets || []);
      setLoginLogs(lg.logs || []);
      setLoginSummary(lg.summary || {});
      setSubscribers(nl.subscribers || []);
      setCmsData({
        siteContent: cms.siteContent || null,
        articles: cms.articles || [],
        careers: cms.careers || [],
        applications: cms.applications || [],
        partners: cms.partners || [],
        testimonials: cms.testimonials || [],
        faqs: cms.faqs || [],
      });
    } catch (err: any) {
      setError(err.message || 'Admin authorization required');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const role = user?.role as string | undefined;
    if (role === 'admin' || role === 'staff') {
      loadData();
    } else {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (inspectingVendor || productModalOpen || payoutTarget) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [inspectingVendor, productModalOpen, payoutTarget]);

  const handleVendorDecision = async (
    vendorId: string,
    status: 'approved' | 'suspended' | 'pending',
    commissionRate?: number
  ) => {
    try {
      await apiFetch(`/admin/vendors/${vendorId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, commissionRate }),
      });
      showToast(`Vendor status updated to ${status}`, 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not update vendor', 'error');
    }
  };

  const handleModerateProduct = async (
    productId: string,
    approvalStatus: 'approved' | 'rejected'
  ) => {
    try {
      await apiFetch(`/admin/products/${productId}/approval`, {
        method: 'PATCH',
        body: JSON.stringify({ approvalStatus }),
      });
      showToast(`Product ${approvalStatus}!`, approvalStatus === 'approved' ? 'success' : 'info');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Moderation failed', 'error');
    }
  };

  const handleAdjustStock = async (
    productId: string,
    variantId: string,
    newStock: number,
    reason = 'Admin Quick Restock'
  ) => {
    try {
      await apiFetch('/admin/inventory/adjust', {
        method: 'PATCH',
        body: JSON.stringify({ productId, variantId, newStock, reason }),
      });
      showToast(`Stock updated to ${newStock}`, 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not adjust stock', 'error');
    }
  };

  const handleUpdateReturn = async (id: string, status: string, refundReference?: string) => {
    try {
      await apiFetch(`/admin/returns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, refundReference }),
      });
      showToast(`Return marked ${status}`, 'success');
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not update return', 'error');
    }
  };

  const handleAssignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/staff', {
        method: 'PATCH',
        body: JSON.stringify(staffForm),
      });
      showToast(`Updated role for ${staffForm.email}`, 'success');
      setStaffForm({ email: '', role: 'staff', staffDepartment: 'Operations' });
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not update staff role', 'error');
    }
  };

  const handleRecordPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payoutTarget) return;
    setRecordingPayout(true);
    try {
      await apiFetch('/admin/payouts', {
        method: 'POST',
        body: JSON.stringify({
          vendorId: payoutTarget.vendorId,
          amount: Number(payoutForm.amount),
          utrNumber: payoutForm.utrNumber,
          note: payoutForm.note,
        }),
      });
      showToast(`Payout recorded for ${payoutTarget.storeName}`, 'success');
      setPayoutTarget(null);
      setPayoutForm({ amount: '', utrNumber: '', note: '' });
      await loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not record payout', 'error');
    } finally {
      setRecordingPayout(false);
    }
  };

  const handleOpenAdminInvoice = async (orderId: string) => {
    try {
      const token = localStorage.getItem('vh_token');
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
      const res = await fetch(`${apiBase}/orders/${orderId}/invoice?format=html`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (!res.ok) throw new Error('Could not open invoice');
      const html = await res.text();
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (err: any) {
      showToast(err.message || 'Could not load invoice', 'error');
    }
  };

  const openCreateProduct = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_PRODUCT,
      variants: [
        {
          ...EMPTY_PRODUCT.variants[0],
          sku: `TRV-${Date.now().toString().slice(-4)}`,
        },
      ],
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (p: any) => {
    setEditingId(p._id);
    setForm({
      ...p,
      componentBreakdown: p.componentBreakdown || EMPTY_PRODUCT.componentBreakdown,
      specsText: (p.specs || []).join(', '),
      variants: (p.variants || []).map((v: any) => ({
        ...v,
        presetKey: v.theme?.isDark ? 'obsidian' : 'cognac',
      })),
    });
    setProductModalOpen(true);
  };

  const handleVariantImageUpload = async (idx: number, file?: File) => {
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const token = localStorage.getItem('vh_token');
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

      const res = await fetch(`${apiBase}/admin/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.message || 'Cloudinary upload failed');
      }
      const next = [...form.variants];
      next[idx].imageUrl = data.url;
      setForm({ ...form, variants: next });
      showToast('Image uploaded to Cloudinary!', 'success');
    } catch (err: any) {
      showToast(err.message || 'Upload failed', 'error');
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const catLabels: Record<string, string> = {
        backpacks: 'Backpacks',
        'travel-bags': 'Travel Bags',
        handbags: 'Handbags & Satchels',
        wallets: 'Wallets',
        accessories: 'Accessories',
      };
      const payload = {
        ...form,
        slug:
          form.slug.trim() ||
          form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        categoryLabel: catLabels[form.category] || 'Accessories',
        price: Number(form.price),
        displayOrder: Number(form.displayOrder),
        specs: form.specsText
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean),
        variants: form.variants.map((v: any) => ({
          colorName: v.colorName,
          variantTitle: v.variantTitle || form.name,
          variantNote: v.variantNote || form.description,
          colorHex: v.colorHex,
          imageUrl: v.imageUrl,
          sku: v.sku,
          stock: Number(v.stock),
          theme: v.theme || THEME_PRESETS[v.presetKey] || THEME_PRESETS.obsidian,
        })),
      };

      if (editingId) {
        await apiFetch(`/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Product updated in MongoDB!', 'success');
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New product published to store!', 'success');
      }
      setProductModalOpen(false);
      loadData();
    } catch (err: any) {
      showToast(err.message || 'Could not save product', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const toggleProductActive = async (p: any) => {
    try {
      await apiFetch(`/products/${p._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !p.isActive }),
      });
      showToast(p.isActive ? 'Moved to Draft (hidden from store)' : 'Published live!', 'info');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Delete this product permanently?')) return;
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      showToast('Product deleted.', 'info');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const updateOrder = async (orderId: string, orderStatus: string, trackingNumber?: string) => {
    try {
      const res = await apiFetch<{ order: any }>(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ orderStatus, trackingNumber }),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      showToast(`Order updated to ${orderStatus}`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ coupon: any }>('/coupons', {
        method: 'POST',
        body: JSON.stringify({
          ...newCoupon,
          value: Number(newCoupon.value),
          minOrderAmount: Number(newCoupon.minOrderAmount),
          maxDiscount: Number(newCoupon.maxDiscount),
          usageLimit: Number(newCoupon.usageLimit),
        }),
      });
      setCoupons([res.coupon, ...coupons]);
      setNewCoupon({ ...newCoupon, code: '' });
      showToast(`Promo code ${res.coupon.code} created!`, 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not create coupon', 'error');
    }
  };

  const handleToggleCoupon = async (cp: any) => {
    try {
      const res = await apiFetch<{ coupon: any }>(`/coupons/${cp._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !cp.isActive }),
      });
      setCoupons((prev) => prev.map((c) => (c._id === cp._id ? res.coupon : c)));
      showToast(res.coupon.isActive ? `${cp.code} activated!` : `${cp.code} paused.`, 'info');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    try {
      await apiFetch(`/coupons/${id}`, { method: 'DELETE' });
      setCoupons((prev) => prev.filter((c) => c._id !== id));
      showToast('Coupon deleted.', 'info');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateTicket = async (id: string, status: string, adminNote?: string) => {
    try {
      const res = await apiFetch<{ ticket: any }>(`/support/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote }),
      });
      setTickets((prev) => prev.map((t) => (t._id === id ? res.ticket : t)));
      showToast(`Ticket marked ${status}`, 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      showToast('Store configuration saved!', 'success');
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const exportOrdersCSV = () => {
    const header = 'OrderNumber,Customer,Email,Coupon,Discount,Amount,Payment,Status\n';
    const rows = orders
      .map(
        (o) =>
          `${o.orderNumber},"${o.user?.name || 'Guest'}","${o.user?.email || ''}","${o.couponCode || ''}",${o.discountAmount || 0},${o.totalAmount},${o.paymentMethod},${o.orderStatus}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'terova-orders.csv';
    a.click();
  };

  const userRole = user?.role as string | undefined;
  if (!user || (userRole !== 'admin' && userRole !== 'staff')) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] text-[#16171A] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl bg-white p-8 text-center shadow-lg space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#163C30] text-[#D4AF37]">
            <Leaf className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-black">Super Admin Console</h1>
          <p className="text-sm text-neutral-600">
            Please sign in with an authorized <strong>Super Admin</strong> or <strong>Staff</strong> account to manage operations.
          </p>
          <button
            onClick={() => setIsProfileOpen(true)}
            className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
          >
            Sign In as Admin
          </button>
          <Link href="/" className="block text-xs font-semibold text-neutral-500 hover:underline">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = orderFilter === 'ALL' || o.orderStatus === orderFilter;
    const matchesQuery =
      !searchQuery ||
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.user?.name?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesQuery;
  });

  const navGroups: { group: string; items: { id: Tab; label: string; icon: any; badge?: number }[] }[] = [
    {
      group: 'Overview',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      ],
    },
    {
      group: 'Marketplace',
      items: [
        { id: 'vendors', label: 'Vendors', icon: Store, badge: stats.pendingVendors || 0 },
        { id: 'transactions', label: 'Payouts & Txns', icon: CreditCard },
      ],
    },
    {
      group: 'Catalog & Ops',
      items: [
        { id: 'catalog', label: 'All Products', icon: Package, badge: stats.pendingProducts || 0 },
        { id: 'inventory', label: 'Inventory', icon: Boxes, badge: stats.lowStockCount || 0 },
        { id: 'orders', label: 'Orders', icon: ShoppingCart },
        { id: 'returns', label: 'Returns & Refunds', icon: RotateCcw, badge: stats.openReturns || 0 },
      ],
    },
    {
      group: 'Growth & Care',
      items: [
        { id: 'coupons', label: 'Promo Codes', icon: Tag },
        { id: 'support', label: 'Support Queue', icon: LifeBuoy },
      ],
    },
    {
      group: 'Website CMS',
      items: [
        { id: 'cms-site', label: 'Pages & Banners', icon: LayoutTemplate },
        { id: 'cms-articles', label: 'Blog & Insights', icon: BookOpen },
        { id: 'cms-careers', label: 'Careers & Jobs', icon: Briefcase },
        {
          id: 'cms-applications',
          label: 'Job Applications',
          icon: ClipboardList,
          badge: cmsData.applications.filter((a: any) => a.status === 'New').length,
        },
        { id: 'cms-partners', label: 'Partners & Clients', icon: Handshake },
        { id: 'cms-testimonials', label: 'Testimonials', icon: MessageSquareQuote },
        { id: 'cms-faqs', label: 'FAQs', icon: HelpCircle },
      ],
    },
    {
      group: 'System',
      items: [
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'staff', label: 'Staff & Roles', icon: UserCog },
        { id: 'audit', label: 'Audit Logs', icon: History },
        ...(userRole === 'admin'
          ? [{ id: 'logins' as Tab, label: 'Login Activity', icon: Shield, badge: loginSummary.failed24h || 0 }]
          : []),
        { id: 'settings', label: 'Configuration', icon: Settings },
      ],
    },
  ];

  return (
    <div className="min-h-screen flex bg-[#F5F6F8] text-[#16171A]">
      {/* GROUPED ENTERPRISE SIDEBAR */}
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
              <div>
                <p className="text-sm font-black tracking-wide uppercase">TEROVA</p>
                <p className="text-[10px] font-semibold text-neutral-400 uppercase">Super Admin</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="space-y-4 overflow-y-auto pr-1 flex-1 no-scrollbar">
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

        <div className="border-t border-black/10 pt-4 mt-4 space-y-3">
          <div className="rounded-xl bg-[#F5F6F8] p-3">
            <p className="text-xs font-bold">{user.name}</p>
            <p className="text-[11px] text-neutral-500 truncate">{user.email}</p>
          </div>
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-xl border border-black/15 py-2.5 text-xs font-bold hover:bg-neutral-50"
          >
            Open Live Site <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 backdrop-blur-md border-b border-black/10 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1.5 rounded-lg border">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg md:text-2xl font-black">
              Super Admin — Hello, {user.name.split(' ')[0]}!
            </h1>
          </div>

          <button
            onClick={openCreateProduct}
            className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            <Plus className="h-4 w-4" /> Add House Product
          </button>
        </header>

        <main className="flex-1 p-5 md:p-8 space-y-8 overflow-x-hidden">
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm font-semibold text-rose-800">
              {error}
            </div>
          )}

          {loading ? (
            <p className="text-sm text-neutral-500">Syncing live MongoDB data...</p>
          ) : (
            <>
              {/* TAB: OVERVIEW */}
              {tab === 'overview' && (
                <div className="space-y-8">
                  {((stats.pendingVendors || 0) > 0 || (stats.pendingProducts || 0) > 0) && (
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 border border-amber-300 p-4 text-sm">
                      <div className="flex items-center gap-3">
                        <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
                        <span className="font-bold text-amber-950">
                          Action Required: {stats.pendingVendors || 0} vendor application(s) &amp;{' '}
                          {stats.pendingProducts || 0} product listing(s) awaiting approval.
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {(stats.pendingVendors || 0) > 0 && (
                          <button
                            onClick={() => setTab('vendors')}
                            className="rounded-full bg-[#163C30] px-4 py-2 text-xs font-bold text-white"
                          >
                            Review Vendors →
                          </button>
                        )}
                        {(stats.pendingProducts || 0) > 0 && (
                          <button
                            onClick={() => setTab('catalog')}
                            className="rounded-full bg-amber-600 px-4 py-2 text-xs font-bold text-white"
                          >
                            Review Products →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl bg-white p-6 border border-black/5 shadow-2xs">
                      <div className="flex justify-between items-center text-xs font-bold uppercase text-neutral-400">
                        <span>Total Marketplace GMV</span>
                        <IndianRupee className="h-4 w-4 text-[#163C30]" />
                      </div>
                      <p className="mt-3 text-3xl font-black">
                        ₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}
                      </p>
                      <p className="mt-1 text-xs text-emerald-700 font-semibold">
                        Commission: ₹{(stats.totalPlatformCommission || 0).toLocaleString('en-IN')}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white p-6 border border-black/5 shadow-2xs">
                      <p className="text-xs font-bold uppercase text-neutral-400">Total Orders</p>
                      <p className="mt-3 text-3xl font-black">{stats.totalOrders || 0}</p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {stats.openReturns || 0} open return/cancel requests
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white p-6 border border-black/5 shadow-2xs">
                      <p className="text-xs font-bold uppercase text-neutral-400">Partner Vendors</p>
                      <p className="mt-3 text-3xl font-black">{stats.totalVendors || 0}</p>
                      <p className="mt-1 text-xs text-amber-700 font-semibold">
                        {stats.pendingVendors || 0} pending approval
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white p-6 border border-black/5 shadow-2xs">
                      <p className="text-xs font-bold uppercase text-neutral-400">Catalog &amp; Stock</p>
                      <p className="mt-3 text-3xl font-black">{stats.activeListings || 0} Live</p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {stats.pendingProducts || 0} pending · {stats.lowStockCount || 0} low stock
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/5">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-base font-extrabold">Recent Orders</h2>
                        <button onClick={() => setTab('orders')} className="text-xs font-bold text-[#163C30]">
                          See All →
                        </button>
                      </div>
                      {orders.length === 0 ? (
                        <p className="text-sm text-neutral-500 py-8 text-center">No orders placed yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {orders.slice(0, 5).map((o) => (
                            <div
                              key={o._id}
                              className="flex items-center justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm"
                            >
                              <div>
                                <p className="font-mono font-bold">{o.orderNumber}</p>
                                <p className="text-xs text-neutral-500">{o.user?.name || 'Customer'}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold">₹{o.totalAmount.toLocaleString('en-IN')}</p>
                                <span className="text-[11px] font-bold text-[#163C30]">{o.orderStatus}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/5">
                      <div className="flex justify-between items-center mb-4">
                        <h2 className="text-base font-extrabold">Marketplace Snapshot</h2>
                        <button onClick={() => setTab('audit')} className="text-xs font-bold text-[#163C30]">
                          Audit Logs →
                        </button>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                          <span>Pending Vendor Requests</span>
                          <strong className="text-amber-700">{stats.pendingVendors || 0}</strong>
                        </div>
                        <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                          <span>Pending Product Approvals</span>
                          <strong className="text-amber-700">{stats.pendingProducts || 0}</strong>
                        </div>
                        <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                          <span>Open Returns / Refunds</span>
                          <strong>{stats.openReturns || 0}</strong>
                        </div>
                        <div className="flex justify-between rounded-xl bg-[#F8F9FA] p-3.5 text-sm">
                          <span>Failed Logins (24h)</span>
                          <strong className="text-rose-600">{loginSummary.failed24h || 0}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: ANALYTICS */}
              {tab === 'analytics' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Net Revenue (Excl. Cancelled)</p>
                      <p className="mt-2 text-3xl font-black">₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Average Order Value (AOV)</p>
                      <p className="mt-2 text-3xl font-black">₹{(stats.aov || 0).toLocaleString('en-IN')}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">Delivered Orders</p>
                      <p className="mt-2 text-3xl font-black">{analytics.statusCounts?.Delivered || 0}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8 rounded-2xl bg-white p-6 border border-black/5">
                      <h2 className="text-base font-extrabold mb-6">7-Day Revenue Trend</h2>
                      <div className="flex items-end justify-between gap-3 h-52 pt-4 border-b border-black/10 pb-2">
                        {(analytics.dailyTrend || []).map((d: any) => {
                          const maxRev = Math.max(
                            1,
                            ...(analytics.dailyTrend || []).map((x: any) => x.revenue)
                          );
                          const heightPct = Math.max(6, Math.round((d.revenue / maxRev) * 100));
                          return (
                            <div key={d.date} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                              <span className="text-[10px] font-bold text-neutral-500 opacity-0 group-hover:opacity-100 transition">
                                ₹{d.revenue.toLocaleString('en-IN')}
                              </span>
                              <div
                                style={{ height: `${heightPct}%` }}
                                className="w-full max-w-[44px] rounded-t-xl bg-[#163C30] group-hover:bg-[#B58938] transition-all"
                              />
                              <span className="text-[11px] font-semibold text-neutral-500">{d.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="lg:col-span-4 rounded-2xl bg-white p-6 border border-black/5 space-y-4">
                      <h2 className="text-base font-extrabold">Revenue by Payment Method</h2>
                      {['ONLINE', 'UPI', 'CARD', 'COD'].map((method) => {
                        const val = analytics.paymentSplit?.[method] || 0;
                        const pct = stats.totalRevenue ? Math.round((val / stats.totalRevenue) * 100) : 0;
                        return (
                          <div key={method} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-bold">
                              <span>{method}</span>
                              <span>₹{val.toLocaleString('en-IN')} ({pct}%)</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                              <div style={{ width: `${pct}%` }} className="h-full bg-[#163C30] rounded-full" />
                            </div>
                          </div>
                        );
                      })}

                      <h3 className="pt-4 text-sm font-extrabold">Fulfilment Pipeline</h3>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {Object.entries(analytics.statusCounts || {}).map(([st, count]: any) => (
                          <div key={st} className="flex justify-between rounded-lg bg-[#F8F9FA] px-3 py-2">
                            <span>{st}</span>
                            <strong>{count}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-2xl bg-white p-6 border border-black/5 space-y-4">
                      <h2 className="text-base font-extrabold">Sales by Category</h2>
                      {(analytics.categorySales || []).length === 0 ? (
                        <p className="text-xs text-neutral-500 py-6">Place orders to populate category sales.</p>
                      ) : (
                        analytics.categorySales.map((c: any) => {
                          const pct = stats.totalRevenue ? Math.round((c.revenue / stats.totalRevenue) * 100) : 0;
                          return (
                            <div key={c.category} className="space-y-1">
                              <div className="flex justify-between text-xs font-bold">
                                <span>{c.category}</span>
                                <span>₹{c.revenue.toLocaleString('en-IN')} ({pct}%)</span>
                              </div>
                              <div className="h-2.5 w-full rounded-full bg-neutral-100 overflow-hidden">
                                <div style={{ width: `${pct}%` }} className="h-full bg-[#B58938] rounded-full" />
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="rounded-2xl bg-white p-6 border border-black/5 space-y-4">
                      <h2 className="text-base font-extrabold">Top-Selling Products</h2>
                      {(analytics.topProducts || []).length === 0 ? (
                        <p className="text-xs text-neutral-500 py-6">No product sales recorded yet.</p>
                      ) : (
                        <div className="space-y-3">
                          {analytics.topProducts.map((tp: any) => (
                            <div key={tp.name} className="flex items-center gap-3 rounded-xl bg-[#F8F9FA] p-3">
                              <img src={tp.imageUrl} alt={tp.name} className="h-11 w-11 rounded-lg bg-white object-contain p-1" />
                              <div className="flex-1">
                                <p className="text-sm font-bold">{tp.name}</p>
                                <p className="text-xs text-neutral-500">{tp.units} units sold</p>
                              </div>
                              <p className="text-sm font-black">₹{tp.revenue.toLocaleString('en-IN')}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: VENDORS */}
              {tab === 'vendors' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-black">Partner Vendors ({vendors.length})</h2>
                    <p className="text-xs text-neutral-500">
                      Review vendor applications, inspect submitted KYC &amp; material documents, and approve stores.
                    </p>
                  </div>

                  {vendors.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center text-sm text-neutral-500 border border-black/10">
                      No vendor applications yet. Sellers can apply via <code>/vendor</code>.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {vendors.map((v) => {
                        const vp = v.vendorProfile || {};
                        return (
                          <div
                            key={v._id}
                            className="rounded-2xl bg-white p-6 border border-black/10 space-y-4 hover:border-black/30 transition shadow-2xs"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {vp.brandLogo ? (
                                  <img
                                    src={vp.brandLogo}
                                    alt={vp.storeName}
                                    className="h-12 w-12 rounded-xl object-contain bg-[#F6F4EF] p-1 border"
                                  />
                                ) : (
                                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#163C30] text-[#D4AF37] font-black">
                                    {vp.storeName?.[0] || 'V'}
                                  </div>
                                )}
                                <div>
                                  <span
                                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                      vp.status === 'approved'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : vp.status === 'suspended'
                                        ? 'bg-rose-100 text-rose-700'
                                        : 'bg-amber-100 text-amber-800'
                                    }`}
                                  >
                                    {vp.status || 'pending'}
                                  </span>
                                  <h3 className="mt-1 text-lg font-black">{vp.storeName || v.name}</h3>
                                  <p className="text-xs text-neutral-500">
                                    Owner: {vp.ownerName || v.name} ({v.email})
                                  </p>
                                </div>
                              </div>

                              <div className="text-right">
                                <label className="block text-[10px] font-bold uppercase text-neutral-400">
                                  Fee %
                                </label>
                                <input
                                  type="number"
                                  min={0}
                                  max={100}
                                  defaultValue={vp.commissionRate ?? 15}
                                  onBlur={(e) =>
                                    handleVendorDecision(
                                      v._id,
                                      vp.status || 'pending',
                                      Number(e.target.value)
                                    )
                                  }
                                  className="mt-1 w-16 rounded-lg border px-2 py-1 text-xs font-bold text-center"
                                />
                              </div>
                            </div>

                            {vp.description && (
                              <p className="text-xs text-neutral-600 line-clamp-2 bg-[#F8F9FA] p-3 rounded-xl">
                                {vp.description}
                              </p>
                            )}

                            <div className="grid grid-cols-2 gap-2 text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl">
                              <p>
                                <strong>Type:</strong> {vp.vendorType || 'Plant-Based Brand'}
                              </p>
                              <p>
                                <strong>Location:</strong> {[vp.city, vp.state].filter(Boolean).join(', ') || 'India'}
                              </p>
                              <p>
                                <strong>Materials:</strong>{' '}
                                {(vp.materialTypes || []).slice(0, 2).join(', ') || 'Plant Bio-Leather'}
                              </p>
                              <p>
                                <strong>PAN:</strong> {vp.panNumber || '—'}
                              </p>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-black/5">
                              <button
                                onClick={() => {
                                  setInspectingVendor(v);
                                  setInspectCommission(vp.commissionRate ?? 15);
                                }}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#163C30] py-2.5 text-xs font-bold text-white hover:bg-[#1f4e3f] transition"
                              >
                                <Eye className="h-4 w-4" /> Review Full Application
                              </button>

                              {vp.status !== 'approved' && (
                                <button
                                  onClick={() => handleVendorDecision(v._id, 'approved')}
                                  className="rounded-full bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                                >
                                  Approve
                                </button>
                              )}

                              {vp.status !== 'suspended' && (
                                <button
                                  onClick={() => handleVendorDecision(v._id, 'suspended')}
                                  className="rounded-full border border-rose-300 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                                >
                                  Suspend
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: TRANSACTIONS & VENDOR PAYOUTS */}
              {tab === 'transactions' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Gross Marketplace Sales
                      </p>
                      <p className="mt-2 text-3xl font-black">
                        ₹{(stats.totalRevenue || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Platform Commission Earned
                      </p>
                      <p className="mt-2 text-3xl font-black text-emerald-700">
                        ₹{(stats.totalPlatformCommission || 0).toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Online Paid (Razorpay / UPI / Card)
                      </p>
                      <p className="mt-2 text-3xl font-black">
                        ₹
                        {(
                          (analytics.paymentSplit?.ONLINE || 0) +
                          (analytics.paymentSplit?.UPI || 0) +
                          (analytics.paymentSplit?.CARD || 0)
                        ).toLocaleString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <h2 className="text-lg font-black">Vendor Payouts Ledger</h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs uppercase text-neutral-500">
                          <tr>
                            <th className="py-3">Seller / Brand</th>
                            <th>Units</th>
                            <th>Gross Sales</th>
                            <th>Discount Share</th>
                            <th>Fee %</th>
                            <th>Platform Fee</th>
                            <th>Net Payable</th>
                            <th>Paid Out</th>
                            <th>Balance Due</th>
                            <th className="text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vendorPayouts.map((vp) => (
                            <tr key={vp.vendorId} className="border-b last:border-0">
                              <td className="py-3 font-bold">{vp.storeName}</td>
                              <td>{vp.unitsSold}</td>
                              <td>₹{(vp.grossSales || 0).toLocaleString('en-IN')}</td>
                              <td className="text-rose-600">
                                −₹{(vp.discountShare || 0).toLocaleString('en-IN')}
                              </td>
                              <td>{vp.commissionRate}%</td>
                              <td className="text-emerald-700 font-semibold">
                                ₹{(vp.platformCommission || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="font-bold">
                                ₹{(vp.netPayable || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="text-neutral-600">
                                ₹{(vp.paidOut || 0).toLocaleString('en-IN')}
                              </td>
                              <td className="font-black text-[#163C30]">
                                ₹{(vp.balanceDue ?? vp.netPayable ?? 0).toLocaleString('en-IN')}
                              </td>
                              <td className="text-right">
                                {vp.vendorId !== 'house' ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPayoutTarget(vp);
                                      setPayoutForm({
                                        amount: String(vp.balanceDue ?? vp.netPayable ?? 0),
                                        utrNumber: '',
                                        note: '',
                                      });
                                    }}
                                    className="rounded-full bg-[#163C30] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90"
                                  >
                                    Record Payout
                                  </button>
                                ) : (
                                  <span className="text-xs text-neutral-400">In-House</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Settled Payouts History */}
                  <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <h2 className="text-lg font-black">
                      Settled Payout History ({payoutsSettled.length})
                    </h2>
                    {payoutsSettled.length === 0 ? (
                      <p className="text-sm text-neutral-500 py-4">
                        No bank settlements recorded yet.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b uppercase text-neutral-500">
                            <tr>
                              <th className="py-2.5">Date</th>
                              <th>Vendor</th>
                              <th>Amount</th>
                              <th>UTR / Reference</th>
                              <th>Note</th>
                            </tr>
                          </thead>
                          <tbody>
                            {payoutsSettled.map((p) => (
                              <tr key={p._id} className="border-b last:border-0">
                                <td className="py-2.5 text-neutral-500">
                                  {new Date(p.paidAt || p.createdAt).toLocaleDateString('en-IN')}
                                </td>
                                <td className="font-bold">{p.storeName}</td>
                                <td className="font-black text-emerald-700">
                                  ₹{(p.amount || 0).toLocaleString('en-IN')}
                                </td>
                                <td className="font-mono">{p.utrNumber}</td>
                                <td className="text-neutral-500">{p.note || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: CATALOG */}
              {tab === 'catalog' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-xl font-black">All Marketplace Products ({products.length})</h2>
                    <button
                      onClick={openCreateProduct}
                      className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" /> New House Product
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {products.map((p) => (
                      <div
                        key={p._id}
                        className="rounded-2xl bg-white p-5 border border-black/10 flex flex-col justify-between gap-4"
                      >
                        <div className="flex items-start gap-4">
                          <img
                            src={p.variants?.[0]?.imageUrl || '/images/backpack.png'}
                            alt={p.name}
                            className="h-20 w-20 rounded-xl bg-[#F6F4EF] object-contain p-2 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                                  p.approvalStatus === 'pending'
                                    ? 'bg-amber-100 text-amber-800'
                                    : p.approvalStatus === 'rejected'
                                    ? 'bg-rose-100 text-rose-700'
                                    : p.isActive
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-neutral-200 text-neutral-600'
                                }`}
                              >
                                {p.approvalStatus === 'approved'
                                  ? p.isActive
                                    ? 'Live'
                                    : 'Draft'
                                  : p.approvalStatus || 'Live'}
                              </span>
                              <span className="text-[11px] text-neutral-500 font-bold">
                                Seller: {p.vendorName || 'TEROVA Atelier'}
                              </span>
                            </div>
                            <h3 className="mt-1 text-base font-extrabold truncate">{p.name}</h3>
                            <p className="text-sm font-black">₹{p.price.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-neutral-500 truncate">{p.material}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {p.variants?.map((v: any) => (
                            <span
                              key={v._id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-3 py-1 text-xs"
                            >
                              <span
                                style={{ backgroundColor: v.colorHex }}
                                className="h-2.5 w-2.5 rounded-full"
                              />
                              {v.colorName}: <strong>{v.stock}</strong>
                            </span>
                          ))}
                        </div>

                        {p.approvalStatus === 'pending' && (
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => handleModerateProduct(p._id, 'approved')}
                              className="flex-1 rounded-full bg-emerald-700 py-2 text-xs font-bold text-white"
                            >
                              Approve &amp; Publish
                            </button>
                            <button
                              onClick={() => handleModerateProduct(p._id, 'rejected')}
                              className="flex-1 rounded-full border border-rose-300 py-2 text-xs font-bold text-rose-700"
                            >
                              Reject
                            </button>
                          </div>
                        )}

                        <div className="flex items-center justify-between border-t border-black/5 pt-3 text-xs font-bold">
                          <button
                            onClick={() => toggleProductActive(p)}
                            className="text-neutral-600 hover:text-black"
                          >
                            {p.isActive ? 'Unpublish' : 'Publish Live'}
                          </button>
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => openEditProduct(p)}
                              className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                            >
                              <Edit3 className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              onClick={() => deleteProduct(p._id)}
                              className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: INVENTORY QUICK RESTOCK */}
              {tab === 'inventory' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">SKU Inventory &amp; Stock Control</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b text-xs uppercase text-neutral-500">
                        <tr>
                          <th className="py-3">SKU</th>
                          <th>Product &amp; Colour</th>
                          <th>Seller</th>
                          <th>Current Stock</th>
                          <th>Set Stock</th>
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
                              <td className="text-xs">{p.vendorName || 'TEROVA Atelier'}</td>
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
                                    onClick={() =>
                                      handleAdjustStock(p._id, v._id, v.stock + 10, 'Quick +10 Restock')
                                    }
                                    className="rounded-lg bg-neutral-100 px-2.5 py-1 text-xs font-bold hover:bg-neutral-200"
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

              {/* TAB: ORDERS */}
              {tab === 'orders' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <h2 className="text-xl font-black">Orders ({filteredOrders.length})</h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="adm-ord-search"
                        name="orderSearch"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search Order # or Name..."
                        className="rounded-full border border-black/15 px-4 py-2 text-xs outline-none"
                      />
                      <select
                        value={orderFilter}
                        onChange={(e) => setOrderFilter(e.target.value)}
                        className="rounded-full border border-black/15 px-3 py-2 text-xs font-bold"
                      >
                        <option value="ALL">All Statuses</option>
                        {['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={exportOrdersCSV}
                        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-4 py-2 text-xs font-bold hover:bg-neutral-200"
                      >
                        <Download className="h-3.5 w-3.5" /> Export CSV
                      </button>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b text-xs uppercase text-neutral-500">
                        <tr>
                          <th className="py-3">Order #</th>
                          <th>Customer &amp; City</th>
                          <th>Items &amp; Sellers</th>
                          <th>Total</th>
                          <th>Tracking #</th>
                          <th>Status</th>
                          <th>Invoice</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((order) => (
                          <tr key={order._id} className="border-b last:border-0">
                            <td className="py-3.5 font-mono font-bold">{order.orderNumber}</td>
                            <td>
                              <p className="font-bold">{order.user?.name || 'Guest'}</p>
                              <p className="text-xs text-neutral-500">
                                {order.shippingAddress?.city} - {order.shippingAddress?.pincode}
                              </p>
                            </td>
                            <td className="text-xs">
                              {order.items?.map((i: any, idx: number) => (
                                <div key={idx}>
                                  {i.name} × {i.quantity}{' '}
                                  <span className="text-neutral-400">
                                    ({i.vendorName || 'House'})
                                  </span>
                                </div>
                              ))}
                            </td>
                            <td className="font-bold">
                              ₹{order.totalAmount.toLocaleString('en-IN')}
                              {order.couponCode && (
                                <span className="block text-[10px] text-emerald-700">
                                  ({order.couponCode})
                                </span>
                              )}
                            </td>
                            <td>
                              <input
                                defaultValue={order.trackingNumber || ''}
                                onBlur={(e) =>
                                  updateOrder(order._id, order.orderStatus, e.target.value)
                                }
                                placeholder="Add AWB / Tracking"
                                className="w-36 rounded-lg border px-2 py-1 text-xs"
                              />
                            </td>
                            <td>
                              <select
                                value={order.orderStatus}
                                onChange={(e) =>
                                  updateOrder(order._id, e.target.value, order.trackingNumber)
                                }
                                className="rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                              >
                                {['Placed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => handleOpenAdminInvoice(order._id)}
                                className="rounded-full border border-black/15 px-3 py-1 text-xs font-bold hover:bg-neutral-50"
                              >
                                Invoice
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* TAB: RETURNS & REFUNDS */}
              {tab === 'returns' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">
                    Returns, Cancellations &amp; Refunds ({returnsList.length})
                  </h2>
                  {returnsList.length === 0 ? (
                    <p className="text-sm text-neutral-500 py-8 text-center">
                      No return or cancellation requests yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {returnsList.map((r) => (
                        <div key={r._id} className="rounded-2xl border p-4 space-y-2 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-black">{r.rmaNumber}</span>
                              <span className="ml-2 text-xs text-neutral-500">
                                Order {r.orderNumber} · {r.type} · ₹
                                {(r.refundAmount || 0).toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                defaultValue={r.refundReference || ''}
                                onBlur={(e) => handleUpdateReturn(r._id, r.status, e.target.value)}
                                placeholder="Refund Ref ID"
                                className="rounded-lg border px-2.5 py-1 text-xs w-32"
                              />
                              <select
                                value={r.status}
                                onChange={(e) =>
                                  handleUpdateReturn(r._id, e.target.value, r.refundReference)
                                }
                                className="rounded-lg border px-2.5 py-1 text-xs font-bold"
                              >
                                {[
                                  'Requested',
                                  'Approved',
                                  'Picked Up',
                                  'Inspected',
                                  'Refunded',
                                  'Rejected',
                                ].map((st) => (
                                  <option key={st} value={st}>{st}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <p className="text-xs text-neutral-500">
                            Customer: {r.user?.name} ({r.user?.email})
                          </p>
                          <p className="text-xs bg-[#F8F9FA] p-2.5 rounded-xl">{r.reason}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: PROMO CODES / COUPONS */}
              {tab === 'coupons' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateCoupon}
                    className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/10 space-y-4 h-fit"
                  >
                    <div>
                      <h2 className="text-lg font-black">Create Promo Code</h2>
                      <p className="text-xs text-neutral-500">
                        Set discount %, min purchase, validity dates &amp; usage cap.
                      </p>
                    </div>
                    <div>
                      <label className="text-[11px] font-bold uppercase text-neutral-500">Coupon Code</label>
                      <input
                        id="cp-code"
                        name="code"
                        required
                        value={newCoupon.code}
                        onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                        placeholder="e.g. FESTIVE15"
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm uppercase font-mono font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Discount Type</label>
                        <select
                          value={newCoupon.discountType}
                          onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm"
                        >
                          <option value="PERCENT">Percentage (%)</option>
                          <option value="FLAT">Flat Amount (₹)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">
                          {newCoupon.discountType === 'PERCENT' ? 'Discount (%)' : 'Discount (₹)'}
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newCoupon.value}
                          onChange={(e) => setNewCoupon({ ...newCoupon, value: Number(e.target.value) })}
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Min Purchase (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={newCoupon.minOrderAmount}
                          onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: Number(e.target.value) })}
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Max Cap (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={newCoupon.maxDiscount}
                          onChange={(e) => setNewCoupon({ ...newCoupon, maxDiscount: Number(e.target.value) })}
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Category</label>
                        <select
                          value={newCoupon.applicableCategory}
                          onChange={(e) => setNewCoupon({ ...newCoupon, applicableCategory: e.target.value })}
                          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm"
                        >
                          <option value="all">All Products</option>
                          <option value="backpacks">Backpacks Only</option>
                          <option value="travel-bags">Travel Bags Only</option>
                          <option value="handbags">Handbags &amp; Satchels</option>
                          <option value="wallets">Wallets Only</option>
                          <option value="accessories">Accessories Only</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Usage Limit</label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={newCoupon.usageLimit}
                          onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: Number(e.target.value) })}
                          className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Valid From</label>
                        <input
                          type="date"
                          required
                          value={newCoupon.startsAt}
                          onChange={(e) => setNewCoupon({ ...newCoupon, startsAt: e.target.value })}
                          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase text-neutral-500">Valid Until</label>
                        <input
                          type="date"
                          required
                          value={newCoupon.expiresAt}
                          onChange={(e) => setNewCoupon({ ...newCoupon, expiresAt: e.target.value })}
                          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                    >
                      Publish Promo Code
                    </button>
                  </form>

                  <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <h2 className="text-lg font-black">All Coupons ({coupons.length})</h2>
                    {coupons.length === 0 ? (
                      <p className="text-sm text-neutral-500">No coupons created yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {coupons.map((cp) => (
                          <div
                            key={cp._id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-black text-[#163C30]">{cp.code}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    cp.isActive
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-neutral-200 text-neutral-600'
                                  }`}
                                >
                                  {cp.isActive ? 'Active' : 'Paused'}
                                </span>
                              </div>
                              <p className="text-xs text-neutral-600 mt-1">
                                {cp.discountType === 'PERCENT' ? `${cp.value}% off` : `₹${cp.value} off`} · Min ₹
                                {cp.minOrderAmount} · Used {cp.usedCount}/{cp.usageLimit}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 text-xs font-bold">
                              <button
                                onClick={() => handleToggleCoupon(cp)}
                                className="rounded-full border px-3 py-1 hover:bg-neutral-50"
                              >
                                {cp.isActive ? 'Pause' : 'Activate'}
                              </button>
                              <button
                                onClick={() => handleDeleteCoupon(cp._id)}
                                className="text-rose-600 hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: SUPPORT QUEUE */}
              {tab === 'support' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">Support &amp; Grievance Queue ({tickets.length})</h2>
                  {tickets.length === 0 ? (
                    <p className="text-sm text-neutral-500 py-8 text-center">
                      No customer support or grievance tickets yet.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {tickets.map((t) => (
                        <div key={t._id} className="rounded-2xl border p-4 space-y-3 text-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="font-mono font-bold">{t.caseNumber}</span>
                              <span className="ml-2 rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-bold">
                                {t.topic}
                              </span>
                            </div>
                            <select
                              value={t.status}
                              onChange={(e) => handleUpdateTicket(t._id, e.target.value, t.adminNote)}
                              className="rounded-lg border px-2.5 py-1 text-xs font-bold"
                            >
                              {['Open', 'Acknowledged', 'In Progress', 'Resolved'].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                          <p className="text-xs text-neutral-500">
                            From: <strong>{t.name}</strong> ({t.email})
                          </p>
                          <p className="text-sm text-neutral-700 bg-[#F8F9FA] p-3 rounded-xl">{t.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: CUSTOMERS & NEWSLETTER SUBSCRIBERS */}
              {tab === 'customers' && (
                <div className="space-y-6">
                  <div className="rounded-2xl bg-white p-6 border border-black/10">
                    <h2 className="mb-4 text-xl font-black">
                      Registered Customers ({customers.length})
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b text-xs uppercase text-neutral-500">
                          <tr>
                            <th className="py-3">Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customers.map((c) => (
                            <tr key={c._id} className="border-b last:border-0">
                              <td className="py-3 font-bold">{c.name}</td>
                              <td>{c.email}</td>
                              <td>{c.phone || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-black">
                        Newsletter Subscribers ({subscribers.length})
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          const csv =
                            'Email,Source,SubscribedAt\n' +
                            subscribers
                              .map((s) => `${s.email},${s.source || 'footer'},${s.createdAt}`)
                              .join('\n');
                          const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'terova-newsletter-subscribers.csv';
                          a.click();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-neutral-100 px-4 py-2 text-xs font-bold hover:bg-neutral-200"
                      >
                        <Download className="h-3.5 w-3.5" /> Export Subscribers CSV
                      </button>
                    </div>
                    {subscribers.length === 0 ? (
                      <p className="text-sm text-neutral-500">No newsletter signups yet.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {subscribers.map((sub) => (
                          <span
                            key={sub._id}
                            className="rounded-full bg-[#F6F4EF] border border-black/10 px-3.5 py-1.5 text-xs font-semibold"
                          >
                            {sub.email}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: STAFF & ROLES */}
              {tab === 'staff' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleAssignStaff}
                    className="lg:col-span-5 rounded-2xl bg-white p-6 border border-black/10 space-y-4 h-fit"
                  >
                    <h2 className="text-lg font-black">Assign Staff Role</h2>
                    <p className="text-xs text-neutral-500">
                      Promote a registered teammate email to Staff or Super Admin.
                    </p>
                    <input
                      required
                      type="email"
                      value={staffForm.email}
                      onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                      placeholder="Teammate Email"
                      className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={staffForm.role}
                        onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                        className="rounded-xl border px-3 py-2.5 text-sm"
                      >
                        <option value="staff">Staff</option>
                        <option value="admin">Super Admin</option>
                        <option value="customer">Demote to Customer</option>
                      </select>
                      <select
                        value={staffForm.staffDepartment}
                        onChange={(e) => setStaffForm({ ...staffForm, staffDepartment: e.target.value })}
                        className="rounded-xl border px-3 py-2.5 text-sm"
                      >
                        {['Operations', 'Catalogue', 'Support', 'Finance', 'CMS'].map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full rounded-full bg-[#163C30] py-3 text-xs font-bold uppercase text-white"
                    >
                      Update Staff Access
                    </button>
                  </form>

                  <div className="lg:col-span-7 rounded-2xl bg-white p-6 border border-black/10 space-y-3">
                    <h2 className="text-lg font-black">Admin &amp; Staff Accounts ({staffList.length})</h2>
                    {staffList.map((st) => (
                      <div
                        key={st._id}
                        className="flex items-center justify-between rounded-xl border p-3.5 text-sm"
                      >
                        <div>
                          <p className="font-bold">{st.name}</p>
                          <p className="text-xs text-neutral-500">{st.email}</p>
                        </div>
                        <span className="rounded-full bg-[#E6EBE0] px-3 py-1 text-xs font-bold text-[#163C30] uppercase">
                          {st.role} {st.staffDepartment ? `· ${st.staffDepartment}` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: AUDIT LOGS */}
              {tab === 'audit' && (
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <h2 className="text-xl font-black">Admin Activity Audit Trail ({auditLogs.length})</h2>
                  {auditLogs.length === 0 ? (
                    <p className="text-sm text-neutral-500 py-8 text-center">
                      No audit events logged yet. Sensitive admin changes will appear here automatically.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b uppercase text-neutral-500">
                          <tr>
                            <th className="py-3">Actor</th>
                            <th>Action</th>
                            <th>Entity</th>
                            <th>Summary</th>
                          </tr>
                        </thead>
                        <tbody>
                          {auditLogs.map((log) => (
                            <tr key={log._id} className="border-b last:border-0">
                              <td className="py-3 font-bold">
                                {log.actorName} ({log.actorRole})
                              </td>
                              <td className="font-mono text-[#163C30]">{log.action}</td>
                              <td>{log.entity}</td>
                              <td className="text-neutral-700">{log.summary}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: LOGIN ACTIVITY & SECURITY MONITOR */}
              {tab === 'logins' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Successful Logins (24h)
                      </p>
                      <p className="mt-2 text-3xl font-black text-emerald-700">
                        {loginSummary.success24h || 0}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Failed Attempts (24h)
                      </p>
                      <p className="mt-2 text-3xl font-black text-rose-600">
                        {loginSummary.failed24h || 0}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-6 border border-black/5">
                      <p className="text-xs font-bold uppercase text-neutral-400">
                        Suspicious Accounts (≥3 Fails)
                      </p>
                      <p className="mt-2 text-3xl font-black text-amber-600">
                        {loginSummary.suspiciousAccounts?.length || 0}
                      </p>
                    </div>
                  </div>

                  {loginSummary.suspiciousAccounts?.length > 0 && (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 space-y-1">
                      <p className="flex items-center gap-2 text-xs font-black uppercase text-rose-800">
                        <AlertTriangle className="h-4 w-4" /> Suspicious Repeated Login Failures Detected (24h)
                      </p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {loginSummary.suspiciousAccounts.map((sa: any) => (
                          <span
                            key={sa.email}
                            className="rounded-full bg-white border border-rose-300 px-3 py-1 text-xs font-bold text-rose-800"
                          >
                            {sa.email} — {sa.attempts} failed attempts
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-black">
                        Login Activity History ({loginLogs.length})
                      </h2>
                      <div className="flex items-center gap-2">
                        {(['ALL', 'SUCCESS', 'FAILED'] as const).map((f) => (
                          <button
                            key={f}
                            onClick={() => setLoginFilter(f)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                              loginFilter === f
                                ? 'bg-[#163C30] text-white'
                                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                            }`}
                          >
                            {f}
                          </button>
                        ))}
                        <button
                          onClick={loadData}
                          className="rounded-full border px-3.5 py-1.5 text-xs font-bold hover:bg-neutral-50"
                        >
                          Refresh
                        </button>
                      </div>
                    </div>

                    {loginLogs.length === 0 ? (
                      <p className="text-sm text-neutral-500 py-8 text-center">
                        No login events recorded yet. Sign out and log back in (or try a wrong password) to see live logs!
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="border-b uppercase text-neutral-500">
                            <tr>
                              <th className="py-3">Time (IST)</th>
                              <th>Email</th>
                              <th>Role</th>
                              <th>Status</th>
                              <th>Reason</th>
                              <th>IP Address</th>
                              <th>Device / Browser</th>
                            </tr>
                          </thead>
                          <tbody>
                            {loginLogs
                              .filter((l) =>
                                loginFilter === 'ALL' ? true : l.status === loginFilter
                              )
                              .map((log) => (
                                <tr key={log._id} className="border-b last:border-0">
                                  <td className="py-3 whitespace-nowrap text-neutral-500">
                                    {new Date(log.createdAt).toLocaleString('en-IN')}
                                  </td>
                                  <td className="font-bold">{log.email}</td>
                                  <td className="uppercase font-semibold">{log.role}</td>
                                  <td>
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                        log.status === 'SUCCESS'
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-rose-100 text-rose-700'
                                      }`}
                                    >
                                      {log.status === 'SUCCESS' && (
                                        <CheckCircle2 className="h-3 w-3" />
                                      )}
                                      {log.status}
                                    </span>
                                  </td>
                                  <td>{log.reason}</td>
                                  <td className="font-mono text-neutral-600">{log.ip || '—'}</td>
                                  <td className="max-w-[200px] truncate text-neutral-500">
                                    {log.userAgent || '—'}
                                  </td>
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: CONFIGURATION */}
              {tab === 'settings' && settings && (
                <form
                  onSubmit={saveSettings}
                  className="max-w-3xl rounded-2xl bg-white p-6 md:p-8 border border-black/10 space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-black">Store &amp; Payment Configuration</h2>
                    <p className="text-xs text-neutral-500">
                      Manage shipping rules, payment methods, and compliance contacts without editing code.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Brand Name</label>
                      <input
                        value={settings.brandName || ''}
                        onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Legal Entity Name</label>
                      <input
                        value={settings.legalEntityName || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, legalEntityName: e.target.value })
                        }
                        placeholder="e.g. TEROVA Atelier Pvt. Ltd."
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold uppercase text-neutral-500">
                        Registered Business Address
                      </label>
                      <input
                        value={settings.registeredAddress || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, registeredAddress: e.target.value })
                        }
                        placeholder="Full registered office address for invoices & compliance"
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">GSTIN</label>
                      <input
                        value={settings.gstin || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, gstin: e.target.value.toUpperCase() })
                        }
                        placeholder="e.g. 27AABCT1234F1Z5"
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm font-mono uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Support Email</label>
                      <input
                        type="email"
                        value={settings.supportEmail || ''}
                        onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Support Phone</label>
                      <input
                        value={settings.supportPhone || ''}
                        onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Grievance Officer</label>
                      <input
                        value={settings.grievanceOfficer || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, grievanceOfficer: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">Grievance Email</label>
                      <input
                        type="email"
                        value={settings.grievanceEmail || ''}
                        onChange={(e) =>
                          setSettings({ ...settings, grievanceEmail: e.target.value })
                        }
                        placeholder="grievance@terova.in"
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">
                        Free Shipping Threshold (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settings.freeShippingThreshold ?? 999}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            freeShippingThreshold: Number(e.target.value),
                          })
                        }
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold uppercase text-neutral-500">
                        Flat Shipping Fee Below Threshold (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={settings.flatShippingFee ?? 99}
                        onChange={(e) =>
                          setSettings({ ...settings, flatShippingFee: Number(e.target.value) })
                        }
                        className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-3 border-t pt-4">
                    <h3 className="text-sm font-extrabold">Payment Modules</h3>
                    <label className="flex items-center justify-between rounded-xl border p-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold">Razorpay (UPI / Cards / Netbanking)</p>
                        <p className="text-xs text-neutral-500">Accept online payments via server verification</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.razorpayEnabled}
                        onChange={(e) => setSettings({ ...settings, razorpayEnabled: e.target.checked })}
                        className="h-4 w-4"
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-xl border p-4 cursor-pointer">
                      <div>
                        <p className="text-sm font-bold">Cash on Delivery (COD)</p>
                        <p className="text-xs text-neutral-500">Enable pay-on-delivery option at checkout</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={settings.codEnabled}
                        onChange={(e) => setSettings({ ...settings, codEnabled: e.target.checked })}
                        className="h-4 w-4"
                      />
                    </label>
                  </div>
                  <button
                    type="submit"
                    className="rounded-full bg-[#163C30] px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-white"
                  >
                    Save Configuration
                  </button>
                </form>
              )}

              {/* TAB GROUP: WEBSITE CMS */}
              {tab.startsWith('cms-') && (
                <WebsiteCmsManager
                  activeTab={tab as CmsTab}
                  cmsData={cmsData}
                  onRefresh={loadData}
                  showToast={showToast}
                  onSwitchTab={(nextTab) => setTab(nextTab)}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 overflow-hidden">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Product Name"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  type="number"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="Price (₹)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5"
                >
                  <option value="backpacks">Backpacks</option>
                  <option value="travel-bags">Travel Bags</option>
                  <option value="handbags">Handbags &amp; Satchels</option>
                  <option value="wallets">Wallets</option>
                  <option value="accessories">Accessories</option>
                </select>
                <input
                  required
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                  placeholder="Material (e.g. Cactus Bio-Leather Composite)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>

              <input
                required
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                placeholder="Short Tagline"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />

              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Full Product Description"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  required
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  placeholder="Dimensions (e.g. 42 × 30 × 15 cm)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  value={form.specsText}
                  onChange={(e) => setForm({ ...form, specsText: e.target.value })}
                  placeholder="Specs (comma separated)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>

              <div className="space-y-2 border-t pt-4">
                <h3 className="font-extrabold text-xs uppercase tracking-wider text-neutral-500">
                  Component Material Breakdown
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    value={form.componentBreakdown?.exterior || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        componentBreakdown: { ...form.componentBreakdown, exterior: e.target.value },
                      })
                    }
                    placeholder="Exterior Material"
                    className="rounded-xl border px-3 py-2 text-xs"
                  />
                  <input
                    value={form.componentBreakdown?.backing || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        componentBreakdown: { ...form.componentBreakdown, backing: e.target.value },
                      })
                    }
                    placeholder="Textile Backing"
                    className="rounded-xl border px-3 py-2 text-xs"
                  />
                  <input
                    value={form.componentBreakdown?.lining || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        componentBreakdown: { ...form.componentBreakdown, lining: e.target.value },
                      })
                    }
                    placeholder="Interior Lining"
                    className="rounded-xl border px-3 py-2 text-xs"
                  />
                  <input
                    value={form.componentBreakdown?.hardware || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        componentBreakdown: { ...form.componentBreakdown, hardware: e.target.value },
                      })
                    }
                    placeholder="Hardware & Zippers"
                    className="rounded-xl border px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold">Colour Variants ({form.variants.length})</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        variants: [
                          ...form.variants,
                          {
                            colorName: 'New Finish',
                            variantTitle: '',
                            variantNote: '',
                            colorHex: '#556347',
                            imageUrl: '/images/backpack.png',
                            sku: `TRV-${Date.now().toString().slice(-4)}`,
                            stock: 10,
                            presetKey: 'sage',
                            theme: THEME_PRESETS.sage,
                          },
                        ],
                      })
                    }
                    className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                  >
                    + Add Colour Variant
                  </button>
                </div>

                {form.variants.map((v: any, idx: number) => (
                  <div key={idx} className="rounded-2xl bg-[#F6F4EF] p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <input
                        required
                        value={v.colorName}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[idx].colorName = e.target.value;
                          setForm({ ...form, variants: next });
                        }}
                        placeholder="Colour Name"
                        className="rounded-lg bg-white px-3 py-2 text-xs"
                      />
                      <input
                        type="color"
                        value={v.colorHex}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[idx].colorHex = e.target.value;
                          setForm({ ...form, variants: next });
                        }}
                        className="h-9 w-full rounded-lg bg-white p-1"
                      />
                      <input
                        type="number"
                        required
                        value={v.stock}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[idx].stock = e.target.value;
                          setForm({ ...form, variants: next });
                        }}
                        placeholder="Stock"
                        className="rounded-lg bg-white px-3 py-2 text-xs"
                      />
                      <select
                        value={v.presetKey}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[idx].presetKey = e.target.value;
                          next[idx].theme = THEME_PRESETS[e.target.value];
                          setForm({ ...form, variants: next });
                        }}
                        className="rounded-lg bg-white px-2 py-2 text-xs"
                      >
                        {Object.entries(THEME_PRESETS).map(([k, val]) => (
                          <option key={k} value={k}>{val.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <input
                        required
                        value={v.imageUrl}
                        onChange={(e) => {
                          const next = [...form.variants];
                          next[idx].imageUrl = e.target.value;
                          setForm({ ...form, variants: next });
                        }}
                        placeholder="Image URL"
                        className="rounded-lg bg-white px-3 py-2 text-xs sm:col-span-2"
                      />
                      <label className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-black/30 bg-white px-3 py-2 text-xs font-bold cursor-pointer hover:bg-neutral-50">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingIdx === idx ? 'Uploading...' : 'Upload PNG'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleVariantImageUpload(idx, e.target.files?.[0])}
                        />
                      </label>
                    </div>
                    <input
                      required
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].sku = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="Unique SKU"
                      className="w-full rounded-lg bg-white px-3 py-2 text-xs"
                    />
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={form.featuredInShowcase}
                  onChange={(e) => setForm({ ...form, featuredInShowcase: e.target.checked })}
                />
                Feature this product in the Homepage Scroll Showcase
              </label>

              <button
                type="submit"
                disabled={savingProduct}
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {savingProduct ? 'Saving to MongoDB...' : editingId ? 'Update Product' : 'Publish Product'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SUPER ADMIN: FULL VENDOR APPLICATION REVIEW MODAL */}
      {inspectingVendor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs overflow-hidden">
          <div className="w-full max-w-4xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
              <div className="flex items-center gap-4">
                {inspectingVendor.vendorProfile?.brandLogo ? (
                  <img
                    src={inspectingVendor.vendorProfile.brandLogo}
                    alt={inspectingVendor.vendorProfile.storeName}
                    className="h-16 w-16 rounded-2xl object-contain bg-[#F6F4EF] p-2 border"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#163C30] text-[#D4AF37] text-2xl font-black">
                    {inspectingVendor.vendorProfile?.storeName?.[0] || 'V'}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-bold uppercase ${
                        inspectingVendor.vendorProfile?.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inspectingVendor.vendorProfile?.status === 'suspended'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {inspectingVendor.vendorProfile?.status || 'pending'}
                    </span>
                    <span className="text-xs text-neutral-400">
                      Applied: {new Date(inspectingVendor.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black mt-1">
                    {inspectingVendor.vendorProfile?.storeName || inspectingVendor.name}
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Legal: {inspectingVendor.vendorProfile?.businessName || inspectingVendor.vendorProfile?.storeName || inspectingVendor.name} · {inspectingVendor.vendorProfile?.registrationType || 'Sole Proprietorship'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setInspectingVendor(null)}
                className="p-2 rounded-full hover:bg-neutral-100 transition"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6 text-sm">
              <section className="rounded-2xl border border-black/10 p-5 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#163C30] border-b pb-2">
                  Section 1: Business &amp; Contact Information
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                  <div>
                    <span className="text-xs text-neutral-400 block">Vendor Type</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.vendorType || 'Plant-Based Leather Brand'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">Owner / Contact Person</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.ownerName || inspectingVendor.name}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">Business Email</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.businessEmail || inspectingVendor.email}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">Mobile Number</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.contactPhone || inspectingVendor.phone || '—'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">City &amp; State</span>
                    <strong className="text-neutral-800">
                      {[inspectingVendor.vendorProfile?.city, inspectingVendor.vendorProfile?.state].filter(Boolean).join(', ') || 'India'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">PIN Code &amp; Country</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.pincode ? `${inspectingVendor.vendorProfile.pincode} (${inspectingVendor.vendorProfile?.country || 'India'})` : 'India'}
                    </strong>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-neutral-400 block">Registered Address</span>
                  <p className="bg-[#F8F9FA] p-3 rounded-xl text-xs mt-1">
                    {inspectingVendor.vendorProfile?.businessAddress || 'Address on file'}
                  </p>
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  {inspectingVendor.vendorProfile?.websiteUrl && (
                    <a
                      href={inspectingVendor.vendorProfile.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#163C30] hover:underline"
                    >
                      <Globe className="h-4 w-4" /> Visit Website ↗
                    </a>
                  )}
                  {inspectingVendor.vendorProfile?.instagramUrl && (
                    <a
                      href={inspectingVendor.vendorProfile.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-700 hover:underline"
                    >
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                      <span>View Social Media ↗</span>
                    </a>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-black/10 p-5 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#163C30] border-b pb-2">
                  Section 2: Brand Profile &amp; Plant-Based Material Disclosure
                </h3>

                <div>
                  <span className="text-xs text-neutral-400 block">Brand Description &amp; Craft Story</span>
                  <p className="mt-1 bg-[#F8F9FA] p-3 rounded-xl text-xs text-neutral-700">
                    {inspectingVendor.vendorProfile?.description || 'Registered plant-based leather brand partner.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <span className="text-xs text-neutral-400 block mb-1">Categories Sold</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(inspectingVendor.vendorProfile?.categories || []).length > 0 ? (
                        inspectingVendor.vendorProfile.categories.map((c: string) => (
                          <span key={c} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold">
                            {c}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-neutral-500 font-semibold">Handbags, Wallets, Accessories</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-neutral-400 block">Manufacturing Type</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.manufacturingType || 'In-house Manufacturing'}
                    </strong>
                    <span className="text-xs text-neutral-400 block mt-2">Material Supplier / Mill</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.materialSupplier || 'Verified Eco Supplier'}
                    </strong>
                  </div>
                </div>

                <div>
                  <span className="text-xs text-neutral-400 block mb-1">Plant-Based / Bio-Leather Types Used</span>
                  <div className="flex flex-wrap gap-1.5">
                    {(inspectingVendor.vendorProfile?.materialTypes || []).length > 0 ? (
                      inspectingVendor.vendorProfile.materialTypes.map((m: string) => (
                        <span key={m} className="rounded-full bg-[#E6EBE0] text-[#3F4D32] px-3 py-1 text-xs font-bold">
                          {m}
                        </span>
                      ))
                    ) : (
                      <span className="rounded-full bg-[#E6EBE0] text-[#3F4D32] px-3 py-1 text-xs font-bold">
                        Plant-Based Leather Composite
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-xs text-neutral-400 block">
                    Actual Material Composition Disclosure (Backing, Resin &amp; Coatings)
                  </span>
                  <p className="mt-1 bg-amber-50/70 border border-amber-200/60 p-3 rounded-xl text-xs text-neutral-800 font-medium">
                    {inspectingVendor.vendorProfile?.materialComposition ||
                      'Bio-based alternative leather composite with protective coating and organic textile backing.'}
                  </p>
                </div>

                {inspectingVendor.vendorProfile?.materialCertUrl && (
                  <div className="pt-1">
                    <a
                      href={inspectingVendor.vendorProfile.materialCertUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-neutral-100 px-4 py-2.5 text-xs font-bold hover:bg-neutral-200 transition"
                    >
                      <FileText className="h-4 w-4 text-[#163C30]" /> View Uploaded Material Spec Sheet / Certificate ↗
                    </a>
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-black/10 p-5 space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#163C30] border-b pb-2">
                  Section 3: Legal KYC &amp; Shipping Fulfilment
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <span className="text-xs text-neutral-400 block">Registration Type</span>
                    <strong className="text-neutral-800">
                      {inspectingVendor.vendorProfile?.registrationType || 'Sole Proprietorship'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">PAN Number</span>
                    <strong className="font-mono text-neutral-800">
                      {inspectingVendor.vendorProfile?.panNumber || 'On file'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-400 block">GST Status</span>
                    <strong className="font-mono text-neutral-800">
                      {inspectingVendor.vendorProfile?.gstin
                        ? `GSTIN: ${inspectingVendor.vendorProfile.gstin}`
                        : inspectingVendor.vendorProfile?.gstRegistered
                        ? 'GST Registered'
                        : 'Non-GST'}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {inspectingVendor.vendorProfile?.panDocUrl && (
                    <a
                      href={inspectingVendor.vendorProfile.panDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold hover:bg-neutral-50"
                    >
                      <FileText className="h-3.5 w-3.5" /> View PAN Card Document ↗
                    </a>
                  )}
                  {inspectingVendor.vendorProfile?.gstDocUrl && (
                    <a
                      href={inspectingVendor.vendorProfile.gstDocUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold hover:bg-neutral-50"
                    >
                      <FileText className="h-3.5 w-3.5" /> View GST Certificate ↗
                    </a>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 pt-2 border-t">
                  <div>
                    <span className="text-xs text-neutral-400 block">Warehouse / Dispatch Address</span>
                    <p className="text-xs mt-1 bg-[#F8F9FA] p-2.5 rounded-xl">
                      {inspectingVendor.vendorProfile?.warehouseAddress ||
                        inspectingVendor.vendorProfile?.businessAddress ||
                        'Registered warehouse address'}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs text-neutral-400 block">Average Dispatch SLA</span>
                      <strong className="text-xs">
                        {inspectingVendor.vendorProfile?.dispatchTime || '1–2 Business Days'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-xs text-neutral-400 block">Return &amp; Exchange Acceptance</span>
                      <strong className="text-xs">
                        {inspectingVendor.vendorProfile?.acceptsReturns !== false
                          ? 'Yes (Accepts 14-Day Returns)'
                          : 'No'}
                      </strong>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-5">
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold uppercase text-neutral-500">
                  Set Platform Commission %:
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={inspectCommission}
                  onChange={(e) => setInspectCommission(Number(e.target.value))}
                  className="w-20 rounded-xl border px-3 py-2 text-sm font-bold text-center"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setInspectingVendor(null)}
                  className="rounded-full border px-5 py-2.5 text-xs font-bold hover:bg-neutral-50"
                >
                  Close
                </button>

                {inspectingVendor.vendorProfile?.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await handleVendorDecision(inspectingVendor._id, 'approved', inspectCommission);
                      setInspectingVendor(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <CheckCircle2 className="h-4 w-4" /> Approve &amp; Activate Store
                  </button>
                )}

                {inspectingVendor.vendorProfile?.status !== 'suspended' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await handleVendorDecision(inspectingVendor._id, 'suspended', inspectCommission);
                      setInspectingVendor(null);
                    }}
                    className="rounded-full border border-rose-300 px-5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    Suspend Store
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {payoutTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                  Vendor Settlement
                </p>
                <h3 className="text-lg font-black">{payoutTarget.storeName}</h3>
              </div>
              <button onClick={() => setPayoutTarget(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayout} className="space-y-4 text-sm">
              <div>
                <label className="text-xs font-bold uppercase text-neutral-500">
                  Payout Amount (₹)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={payoutForm.amount}
                  onChange={(e) => setPayoutForm({ ...payoutForm, amount: e.target.value })}
                  className="mt-1 w-full rounded-xl border px-3.5 py-2.5 font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-neutral-500">
                  Bank UTR / IMPS / NEFT Reference *
                </label>
                <input
                  required
                  value={payoutForm.utrNumber}
                  onChange={(e) => setPayoutForm({ ...payoutForm, utrNumber: e.target.value })}
                  placeholder="e.g. HDFC0004829104"
                  className="mt-1 w-full rounded-xl border px-3.5 py-2.5 font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase text-neutral-500">
                  Settlement Note (optional)
                </label>
                <input
                  value={payoutForm.note}
                  onChange={(e) => setPayoutForm({ ...payoutForm, note: e.target.value })}
                  placeholder="e.g. December Week 3 Settlement"
                  className="mt-1 w-full rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <button
                type="submit"
                disabled={recordingPayout}
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {recordingPayout ? 'Recording...' : 'Confirm & Record Payout'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}