// client/src/components/admin/WebsiteCmsManager.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Upload,
  Save,
  ExternalLink,
  Sparkles,
  Star,
  CheckCircle2,
  FileText,
  Globe,
  Briefcase,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { apiFetch, apiUpload } from '@/services/api';

export type CmsTab =
  | 'cms-site'
  | 'cms-articles'
  | 'cms-careers'
  | 'cms-applications'
  | 'cms-partners'
  | 'cms-testimonials'
  | 'cms-faqs';

interface Props {
  activeTab: CmsTab;
  cmsData: {
    siteContent: any;
    articles: any[];
    careers: any[];
    applications: any[];
    partners: any[];
    testimonials: any[];
    faqs: any[];
  };
  onRefresh: () => Promise<void> | void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
  onSwitchTab: (tab: CmsTab) => void;
}

const ARTICLE_CATEGORIES = [
  'Materials',
  'Craftsmanship',
  'Sustainability',
  'Care Guide',
  'Journal',
  'Announcements',
];

const PARTNER_TYPES = [
  'Material Supplier',
  'B2B Client',
  'Retail Stockist',
  'Certification & Alliance',
];

const FAQ_CATEGORIES = [
  'Materials & Care',
  'Orders & Shipping',
  'Returns & Warranty',
  'Vendor Marketplace',
  'Sustainability & Ethics',
];

const APPLICATION_STATUSES = [
  'New',
  'Reviewed',
  'Shortlisted',
  'Interviewing',
  'Offer',
  'Rejected',
];

export default function WebsiteCmsManager({
  activeTab,
  cmsData,
  onRefresh,
  showToast,
  onSwitchTab,
}: Props) {
  const [siteSubTab, setSiteSubTab] = useState<'home' | 'about' | 'contact'>('home');
  const [siteForm, setSiteForm] = useState<any>(cmsData.siteContent || {});
  const [savingSite, setSavingSite] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Modal & Form states
  const [articleModal, setArticleModal] = useState(false);
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [articleForm, setArticleForm] = useState<any>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Journal',
    coverImage: '',
    authorName: 'TEROVA Editorial',
    authorRole: 'Material Research Atelier',
    tagsText: '',
    readTimeMinutes: 4,
    featured: false,
    isPublished: true,
  });

  const [careerModal, setCareerModal] = useState(false);
  const [editingCareerId, setEditingCareerId] = useState<string | null>(null);
  const [careerForm, setCareerForm] = useState<any>({
    title: '',
    slug: '',
    department: 'Design & Atelier',
    location: 'Mumbai / Hybrid',
    employmentType: 'Full-time',
    experienceLevel: '2–5 Years',
    salaryRange: 'Competitive',
    summary: '',
    responsibilitiesText: '',
    requirementsText: '',
    isOpen: true,
  });

  const [appStatusFilter, setAppStatusFilter] = useState<string>('ALL');

  const [partnerModal, setPartnerModal] = useState(false);
  const [editingPartnerId, setEditingPartnerId] = useState<string | null>(null);
  const [partnerForm, setPartnerForm] = useState<any>({
    name: '',
    partnerType: 'Material Supplier',
    logoUrl: '',
    websiteUrl: '',
    location: '',
    summary: '',
    highlightMetric: '',
    featured: false,
    displayOrder: 0,
    isActive: true,
  });

  const [testimonialModal, setTestimonialModal] = useState(false);
  const [editingTestimonialId, setEditingTestimonialId] = useState<string | null>(null);
  const [testimonialForm, setTestimonialForm] = useState<any>({
    customerName: '',
    customerLocation: '',
    customerTitle: 'Verified Collector',
    productName: '',
    rating: 5,
    quote: '',
    avatarUrl: '',
    verifiedPurchase: true,
    featured: false,
    displayOrder: 0,
    isActive: true,
  });

  const [faqModal, setFaqModal] = useState(false);
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState<string>('ALL');
  const [faqForm, setFaqForm] = useState<any>({
    question: '',
    answer: '',
    category: 'Materials & Care',
    displayOrder: 0,
    isActive: true,
  });

  useEffect(() => {
    if (cmsData.siteContent) {
      setSiteForm(JSON.parse(JSON.stringify(cmsData.siteContent)));
    }
  }, [cmsData.siteContent]);

  useEffect(() => {
    const anyModal =
      articleModal || careerModal || partnerModal || testimonialModal || faqModal;
    if (anyModal) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [articleModal, careerModal, partnerModal, testimonialModal, faqModal]);

  const uploadToCloudinary = async (file: File | undefined, key: string): Promise<string | null> => {
    if (!file) return null;
    setUploadingKey(key);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const data = await apiUpload('/admin/upload', fd);
      showToast('Asset uploaded to Cloudinary!', 'success');
      return data.url;
    } catch (err: any) {
      showToast(err.message || 'Upload failed', 'error');
      return null;
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    try {
      const res = await apiFetch<any>('/cms/admin/seed', { method: 'POST' });
      showToast(res.message || 'Starter CMS content synced!', 'success');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not seed CMS data', 'error');
    } finally {
      setSeeding(false);
    }
  };

  // ==========================================
  // SITE CONTENT (HOME / ABOUT / CONTACT)
  // ==========================================
  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSite(true);
    try {
      await apiFetch('/cms/admin/site', {
        method: 'PUT',
        body: JSON.stringify({
          home: siteForm.home,
          about: siteForm.about,
          contact: siteForm.contact,
        }),
      });
      showToast('Website page content saved live!', 'success');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save site content', 'error');
    } finally {
      setSavingSite(false);
    }
  };

  // ==========================================
  // ARTICLES CRUD
  // ==========================================
  const openCreateArticle = () => {
    setEditingArticleId(null);
    setArticleForm({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      category: 'Journal',
      coverImage: '',
      authorName: 'TEROVA Editorial',
      authorRole: 'Material Research Atelier',
      tagsText: '',
      readTimeMinutes: 4,
      featured: false,
      isPublished: true,
    });
    setArticleModal(true);
  };

  const openEditArticle = (a: any) => {
    setEditingArticleId(a._id);
    setArticleForm({
      ...a,
      tagsText: (a.tags || []).join(', '),
    });
    setArticleModal(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...articleForm,
        readTimeMinutes: Number(articleForm.readTimeMinutes) || 4,
        tags: (articleForm.tagsText || '')
          .split(',')
          .map((t: string) => t.trim())
          .filter(Boolean),
      };
      delete payload.tagsText;

      if (editingArticleId) {
        await apiFetch(`/cms/admin/articles/${editingArticleId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Article updated!', 'success');
      } else {
        await apiFetch('/cms/admin/articles', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Article published!', 'success');
      }
      setArticleModal(false);
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save article', 'error');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!confirm('Delete this article permanently?')) return;
    try {
      await apiFetch(`/cms/admin/articles/${id}`, { method: 'DELETE' });
      showToast('Article deleted.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // ==========================================
  // CAREERS CRUD
  // ==========================================
  const openCreateCareer = () => {
    setEditingCareerId(null);
    setCareerForm({
      title: '',
      slug: '',
      department: 'Design & Atelier',
      location: 'Mumbai / Hybrid',
      employmentType: 'Full-time',
      experienceLevel: '2–5 Years',
      salaryRange: 'Competitive',
      summary: '',
      responsibilitiesText: '',
      requirementsText: '',
      isOpen: true,
    });
    setCareerModal(true);
  };

  const openEditCareer = (c: any) => {
    setEditingCareerId(c._id);
    setCareerForm({
      ...c,
      responsibilitiesText: (c.responsibilities || []).join('\n'),
      requirementsText: (c.requirements || []).join('\n'),
    });
    setCareerModal(true);
  };

  const handleSaveCareer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...careerForm,
        responsibilities: (careerForm.responsibilitiesText || '')
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean),
        requirements: (careerForm.requirementsText || '')
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean),
      };
      delete payload.responsibilitiesText;
      delete payload.requirementsText;

      if (editingCareerId) {
        await apiFetch(`/cms/admin/careers/${editingCareerId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Job opening updated!', 'success');
      } else {
        await apiFetch('/cms/admin/careers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Job opening created!', 'success');
      }
      setCareerModal(false);
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save job opening', 'error');
    }
  };

  const handleDeleteCareer = async (id: string) => {
    if (!confirm('Delete this job posting and its applications?')) return;
    try {
      await apiFetch(`/cms/admin/careers/${id}`, { method: 'DELETE' });
      showToast('Job posting deleted.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // ==========================================
  // APPLICATIONS
  // ==========================================
  const handleUpdateApplication = async (id: string, status: string, adminNote?: string) => {
    try {
      await apiFetch(`/cms/admin/applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote }),
      });
      showToast(`Candidate marked ${status}`, 'success');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteApplication = async (id: string) => {
    if (!confirm('Remove this candidate application?')) return;
    try {
      await apiFetch(`/cms/admin/applications/${id}`, { method: 'DELETE' });
      showToast('Application removed.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // ==========================================
  // PARTNERS CRUD
  // ==========================================
  const openCreatePartner = () => {
    setEditingPartnerId(null);
    setPartnerForm({
      name: '',
      partnerType: 'Material Supplier',
      logoUrl: '',
      websiteUrl: '',
      location: '',
      summary: '',
      highlightMetric: '',
      featured: false,
      displayOrder: 0,
      isActive: true,
    });
    setPartnerModal(true);
  };

  const openEditPartner = (p: any) => {
    setEditingPartnerId(p._id);
    setPartnerForm({ ...p });
    setPartnerModal(true);
  };

  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...partnerForm, displayOrder: Number(partnerForm.displayOrder) || 0 };
      if (editingPartnerId) {
        await apiFetch(`/cms/admin/partners/${editingPartnerId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Partner updated!', 'success');
      } else {
        await apiFetch('/cms/admin/partners', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Partner added!', 'success');
      }
      setPartnerModal(false);
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save partner', 'error');
    }
  };

  const handleDeletePartner = async (id: string) => {
    if (!confirm('Delete this partner?')) return;
    try {
      await apiFetch(`/cms/admin/partners/${id}`, { method: 'DELETE' });
      showToast('Partner deleted.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // ==========================================
  // TESTIMONIALS CRUD
  // ==========================================
  const openCreateTestimonial = () => {
    setEditingTestimonialId(null);
    setTestimonialForm({
      customerName: '',
      customerLocation: '',
      customerTitle: 'Verified Collector',
      productName: '',
      rating: 5,
      quote: '',
      avatarUrl: '',
      verifiedPurchase: true,
      featured: false,
      displayOrder: 0,
      isActive: true,
    });
    setTestimonialModal(true);
  };

  const openEditTestimonial = (t: any) => {
    setEditingTestimonialId(t._id);
    setTestimonialForm({ ...t });
    setTestimonialModal(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...testimonialForm,
        rating: Number(testimonialForm.rating) || 5,
        displayOrder: Number(testimonialForm.displayOrder) || 0,
      };
      if (editingTestimonialId) {
        await apiFetch(`/cms/admin/testimonials/${editingTestimonialId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Testimonial updated!', 'success');
      } else {
        await apiFetch('/cms/admin/testimonials', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('Testimonial added!', 'success');
      }
      setTestimonialModal(false);
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save testimonial', 'error');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    try {
      await apiFetch(`/cms/admin/testimonials/${id}`, { method: 'DELETE' });
      showToast('Testimonial deleted.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // ==========================================
  // FAQS CRUD
  // ==========================================
  const openCreateFaq = () => {
    setEditingFaqId(null);
    setFaqForm({
      question: '',
      answer: '',
      category: 'Materials & Care',
      displayOrder: 0,
      isActive: true,
    });
    setFaqModal(true);
  };

  const openEditFaq = (f: any) => {
    setEditingFaqId(f._id);
    setFaqForm({ ...f });
    setFaqModal(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { ...faqForm, displayOrder: Number(faqForm.displayOrder) || 0 };
      if (editingFaqId) {
        await apiFetch(`/cms/admin/faqs/${editingFaqId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('FAQ updated!', 'success');
      } else {
        await apiFetch('/cms/admin/faqs', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('FAQ added!', 'success');
      }
      setFaqModal(false);
      await onRefresh();
    } catch (err: any) {
      showToast(err.message || 'Could not save FAQ', 'error');
    }
  };

  const handleDeleteFaq = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    try {
      await apiFetch(`/cms/admin/faqs/${id}`, { method: 'DELETE' });
      showToast('FAQ deleted.', 'info');
      await onRefresh();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* TOP CMS UTILITY BAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#132617] text-[#F7F5EE] p-5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37]">
            TEROVA Website CMS
          </p>
          <p className="text-sm font-bold mt-0.5">
            Live database control for Home, About, Blog, Careers, Partners, Reviews &amp; FAQs
          </p>
        </div>
        <button
          type="button"
          onClick={handleSeedStarter}
          disabled={seeding}
          className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-4 py-2 text-xs font-black text-[#132617] hover:opacity-90 disabled:opacity-60"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {seeding ? 'Syncing...' : 'Sync Starter CMS Content'}
        </button>
      </div>

      {/* 1. PAGES & BANNERS (HOME / ABOUT / CONTACT) */}
      {activeTab === 'cms-site' && siteForm?.home && (
        <form onSubmit={handleSaveSiteContent} className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'home', label: 'Home Page & Banners', href: '/' },
                  { id: 'about', label: 'About Us / Story', href: '/our-story' },
                  { id: 'contact', label: 'Contact Us', href: '/contact' },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSiteSubTab(sub.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    siteSubTab === sub.id
                      ? 'bg-[#163C30] text-white'
                      : 'bg-white border border-black/10 text-neutral-600 hover:bg-neutral-50'
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingSite}
              className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-6 py-2.5 text-xs font-bold text-white"
            >
              <Save className="h-4 w-4" />
              {savingSite ? 'Saving...' : 'Publish Page Changes'}
            </button>
          </div>

          {/* SUB-TAB: HOME */}
          {siteSubTab === 'home' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-black text-base">Top Announcement Banner</h3>
                  <label className="flex items-center gap-2 text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={Boolean(siteForm.home.announcementEnabled)}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          home: { ...siteForm.home, announcementEnabled: e.target.checked },
                        })
                      }
                    />
                    Visible
                  </label>
                </div>
                <input
                  value={siteForm.home.announcementText || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, announcementText: e.target.value },
                    })
                  }
                  placeholder="Banner Announcement Text"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={siteForm.home.announcementLinkText || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, announcementLinkText: e.target.value },
                      })
                    }
                    placeholder="CTA Label"
                    className="rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                  <input
                    value={siteForm.home.announcementLinkHref || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, announcementLinkHref: e.target.value },
                      })
                    }
                    placeholder="CTA Route (/collection)"
                    className="rounded-xl border px-3.5 py-2.5 text-sm"
                  />
                </div>

                <h3 className="font-black text-base pt-3 border-t">Hero Section</h3>
                <input
                  value={siteForm.home.heroEyebrow || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, heroEyebrow: e.target.value },
                    })
                  }
                  placeholder="Eyebrow Text"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-xs uppercase tracking-wider"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={siteForm.home.heroHeadline || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroHeadline: e.target.value },
                      })
                    }
                    placeholder="Hero Headline"
                    className="rounded-xl border px-3.5 py-2.5 text-sm font-bold"
                  />
                  <input
                    value={siteForm.home.heroItalicAccent || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroItalicAccent: e.target.value },
                      })
                    }
                    placeholder="Serif Italic Accent"
                    className="rounded-xl border px-3.5 py-2.5 text-sm italic"
                  />
                </div>
                <textarea
                  rows={3}
                  value={siteForm.home.heroSubheadline || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, heroSubheadline: e.target.value },
                    })
                  }
                  placeholder="Hero Subheadline"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    value={siteForm.home.heroPrimaryCtaLabel || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroPrimaryCtaLabel: e.target.value },
                      })
                    }
                    placeholder="Primary CTA Label"
                    className="rounded-xl border px-3.5 py-2 text-xs"
                  />
                  <input
                    value={siteForm.home.heroPrimaryCtaHref || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroPrimaryCtaHref: e.target.value },
                      })
                    }
                    placeholder="Primary CTA Href"
                    className="rounded-xl border px-3.5 py-2 text-xs"
                  />
                  <input
                    value={siteForm.home.heroSecondaryCtaLabel || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroSecondaryCtaLabel: e.target.value },
                      })
                    }
                    placeholder="Secondary CTA Label"
                    className="rounded-xl border px-3.5 py-2 text-xs"
                  />
                  <input
                    value={siteForm.home.heroSecondaryCtaHref || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        home: { ...siteForm.home, heroSecondaryCtaHref: e.target.value },
                      })
                    }
                    placeholder="Secondary CTA Href"
                    className="rounded-xl border px-3.5 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                <h3 className="font-black text-base border-b pb-3">Vision &amp; Manifesto Block</h3>
                <input
                  value={siteForm.home.visionEyebrow || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, visionEyebrow: e.target.value },
                    })
                  }
                  placeholder="Vision Eyebrow"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs uppercase"
                />
                <input
                  value={siteForm.home.visionTitle || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, visionTitle: e.target.value },
                    })
                  }
                  placeholder="Vision Title"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold"
                />
                <textarea
                  rows={3}
                  value={siteForm.home.visionDescription || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, visionDescription: e.target.value },
                    })
                  }
                  placeholder="Vision Description"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Vision Metrics
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          home: {
                            ...siteForm.home,
                            visionStats: [
                              ...(siteForm.home.visionStats || []),
                              { value: '100%', label: 'New Metric' },
                            ],
                          },
                        })
                      }
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                    >
                      + Add Stat
                    </button>
                  </div>
                  {(siteForm.home.visionStats || []).map((st: any, idx: number) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        value={st.value}
                        onChange={(e) => {
                          const next = [...siteForm.home.visionStats];
                          next[idx].value = e.target.value;
                          setSiteForm({ ...siteForm, home: { ...siteForm.home, visionStats: next } });
                        }}
                        placeholder="Value (e.g. 78%)"
                        className="w-28 rounded-lg border px-3 py-2 text-xs font-bold"
                      />
                      <input
                        value={st.label}
                        onChange={(e) => {
                          const next = [...siteForm.home.visionStats];
                          next[idx].label = e.target.value;
                          setSiteForm({ ...siteForm, home: { ...siteForm.home, visionStats: next } });
                        }}
                        placeholder="Label"
                        className="flex-1 rounded-lg border px-3 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteForm.home.visionStats.filter((_: any, i: number) => i !== idx);
                          setSiteForm({ ...siteForm, home: { ...siteForm.home, visionStats: next } });
                        }}
                        className="text-rose-600 px-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <h3 className="font-black text-base pt-3 border-t">Mid-Page Marketplace Banner</h3>
                <input
                  value={siteForm.home.midBannerEyebrow || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, midBannerEyebrow: e.target.value },
                    })
                  }
                  placeholder="Banner Eyebrow"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs"
                />
                <input
                  value={siteForm.home.midBannerTitle || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, midBannerTitle: e.target.value },
                    })
                  }
                  placeholder="Banner Title"
                  className="w-full rounded-xl border px-3.5 py-2 text-sm font-bold"
                />
                <textarea
                  rows={2}
                  value={siteForm.home.midBannerSubtitle || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      home: { ...siteForm.home, midBannerSubtitle: e.target.value },
                    })
                  }
                  placeholder="Banner Subtitle"
                  className="w-full rounded-xl border px-3.5 py-2 text-sm"
                />
              </div>
            </div>
          )}

          {/* SUB-TAB: ABOUT US */}
          {siteSubTab === 'about' && siteForm?.about && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                <h3 className="font-black text-base border-b pb-3">About Us Hero &amp; Story</h3>
                <input
                  value={siteForm.about.heroEyebrow || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      about: { ...siteForm.about, heroEyebrow: e.target.value },
                    })
                  }
                  placeholder="Eyebrow"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs uppercase"
                />
                <input
                  value={siteForm.about.heroTitle || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      about: { ...siteForm.about, heroTitle: e.target.value },
                    })
                  }
                  placeholder="About Headline"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold"
                />
                <textarea
                  rows={2}
                  value={siteForm.about.heroSubtitle || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      about: { ...siteForm.about, heroSubtitle: e.target.value },
                    })
                  }
                  placeholder="About Subtitle"
                  className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold uppercase text-neutral-500">
                      Brand Narrative Paragraphs
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          about: {
                            ...siteForm.about,
                            storyParagraphs: [...(siteForm.about.storyParagraphs || []), ''],
                          },
                        })
                      }
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                    >
                      + Add Paragraph
                    </button>
                  </div>
                  {(siteForm.about.storyParagraphs || []).map((para: string, idx: number) => (
                    <div key={idx} className="flex gap-2 items-start">
                      <textarea
                        rows={2}
                        value={para}
                        onChange={(e) => {
                          const next = [...siteForm.about.storyParagraphs];
                          next[idx] = e.target.value;
                          setSiteForm({
                            ...siteForm,
                            about: { ...siteForm.about, storyParagraphs: next },
                          });
                        }}
                        className="flex-1 rounded-xl border px-3.5 py-2 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = siteForm.about.storyParagraphs.filter(
                            (_: any, i: number) => i !== idx
                          );
                          setSiteForm({
                            ...siteForm,
                            about: { ...siteForm.about, storyParagraphs: next },
                          });
                        }}
                        className="text-rose-600 p-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* JOURNEY TIMELINE */}
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="font-black text-base">Journey Timeline</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          about: {
                            ...siteForm.about,
                            milestones: [
                              ...(siteForm.about.milestones || []),
                              { year: '2026', title: '', description: '' },
                            ],
                          },
                        })
                      }
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                    >
                      + Add Milestone
                    </button>
                  </div>
                  {(siteForm.about.milestones || []).map((m: any, idx: number) => (
                    <div key={idx} className="rounded-xl bg-[#F8F9FA] p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          value={m.year}
                          onChange={(e) => {
                            const next = [...siteForm.about.milestones];
                            next[idx].year = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, milestones: next } });
                          }}
                          placeholder="Year"
                          className="w-24 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <input
                          value={m.title}
                          onChange={(e) => {
                            const next = [...siteForm.about.milestones];
                            next[idx].title = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, milestones: next } });
                          }}
                          placeholder="Milestone Title"
                          className="flex-1 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = siteForm.about.milestones.filter((_: any, i: number) => i !== idx);
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, milestones: next } });
                          }}
                          className="text-rose-600 px-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={m.description}
                        onChange={(e) => {
                          const next = [...siteForm.about.milestones];
                          next[idx].description = e.target.value;
                          setSiteForm({ ...siteForm, about: { ...siteForm.about, milestones: next } });
                        }}
                        placeholder="Milestone Description"
                        className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>

                {/* ACHIEVEMENTS */}
                <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="font-black text-base">Key Achievements</h3>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm({
                          ...siteForm,
                          about: {
                            ...siteForm.about,
                            achievements: [
                              ...(siteForm.about.achievements || []),
                              { metric: '', label: '', detail: '' },
                            ],
                          },
                        })
                      }
                      className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                    >
                      + Add Achievement
                    </button>
                  </div>
                  {(siteForm.about.achievements || []).map((a: any, idx: number) => (
                    <div key={idx} className="rounded-xl bg-[#F8F9FA] p-3 space-y-2">
                      <div className="flex gap-2">
                        <input
                          value={a.metric}
                          onChange={(e) => {
                            const next = [...siteForm.about.achievements];
                            next[idx].metric = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, achievements: next } });
                          }}
                          placeholder="Metric (e.g. 12,000+)"
                          className="w-28 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <input
                          value={a.label}
                          onChange={(e) => {
                            const next = [...siteForm.about.achievements];
                            next[idx].label = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, achievements: next } });
                          }}
                          placeholder="Label"
                          className="flex-1 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = siteForm.about.achievements.filter(
                              (_: any, i: number) => i !== idx
                            );
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, achievements: next } });
                          }}
                          className="text-rose-600 px-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        value={a.detail || ''}
                        onChange={(e) => {
                          const next = [...siteForm.about.achievements];
                          next[idx].detail = e.target.value;
                          setSiteForm({ ...siteForm, about: { ...siteForm.about, achievements: next } });
                        }}
                        placeholder="Supporting detail"
                        className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* TEAM MEMBERS */}
              <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="font-black text-base">Leadership &amp; Atelier Team</h3>
                  <button
                    type="button"
                    onClick={() =>
                      setSiteForm({
                        ...siteForm,
                        about: {
                          ...siteForm.about,
                          team: [
                            ...(siteForm.about.team || []),
                            { name: '', role: '', bio: '', imageUrl: '', linkedinUrl: '' },
                          ],
                        },
                      })
                    }
                    className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-bold"
                  >
                    + Add Team Member
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(siteForm.about.team || []).map((tm: any, idx: number) => (
                    <div key={idx} className="rounded-xl bg-[#F8F9FA] p-4 space-y-2.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[11px] font-bold uppercase text-neutral-400">
                          Member #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const next = siteForm.about.team.filter((_: any, i: number) => i !== idx);
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                          }}
                          className="text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          value={tm.name}
                          onChange={(e) => {
                            const next = [...siteForm.about.team];
                            next[idx].name = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                          }}
                          placeholder="Full Name"
                          className="rounded-lg border bg-white px-3 py-1.5 text-xs font-bold"
                        />
                        <input
                          value={tm.role}
                          onChange={(e) => {
                            const next = [...siteForm.about.team];
                            next[idx].role = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                          }}
                          placeholder="Role / Title"
                          className="rounded-lg border bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={tm.bio || ''}
                        onChange={(e) => {
                          const next = [...siteForm.about.team];
                          next[idx].bio = e.target.value;
                          setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                        }}
                        placeholder="Short Bio"
                        className="w-full rounded-lg border bg-white px-3 py-1.5 text-xs"
                      />
                      <div className="flex gap-2">
                        <input
                          value={tm.imageUrl || ''}
                          onChange={(e) => {
                            const next = [...siteForm.about.team];
                            next[idx].imageUrl = e.target.value;
                            setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                          }}
                          placeholder="Photo URL"
                          className="flex-1 rounded-lg border bg-white px-3 py-1.5 text-xs"
                        />
                        <label className="inline-flex items-center gap-1 rounded-lg border bg-white px-3 py-1.5 text-xs font-bold cursor-pointer">
                          <Upload className="h-3.5 w-3.5" />
                          {uploadingKey === `team-${idx}` ? '...' : 'Upload'}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const url = await uploadToCloudinary(e.target.files?.[0], `team-${idx}`);
                              if (url) {
                                const next = [...siteForm.about.team];
                                next[idx].imageUrl = url;
                                setSiteForm({ ...siteForm, about: { ...siteForm.about, team: next } });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">
                      Our Mission
                    </label>
                    <textarea
                      rows={3}
                      value={siteForm.about.mission || ''}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          about: { ...siteForm.about, mission: e.target.value },
                        })
                      }
                      placeholder="Company Mission"
                      className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold uppercase text-neutral-500">
                      Our Vision
                    </label>
                    <textarea
                      rows={3}
                      value={siteForm.about.vision || ''}
                      onChange={(e) =>
                        setSiteForm({
                          ...siteForm,
                          about: { ...siteForm.about, vision: e.target.value },
                        })
                      }
                      placeholder="Long-Term Vision"
                      className="mt-1 w-full rounded-xl border px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    value={siteForm.about.ctaTitle || ''}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        about: { ...siteForm.about, ctaTitle: e.target.value },
                      })
                    }
                    placeholder="Bottom CTA Headline (e.g. Let's Build Something Great Together.)"
                    className="rounded-xl border px-3.5 py-2 text-xs font-bold"
                  />
                  <input
                    value={(siteForm.about.certifications || []).join(', ')}
                    onChange={(e) =>
                      setSiteForm({
                        ...siteForm,
                        about: {
                          ...siteForm.about,
                          certifications: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      })
                    }
                    placeholder="Certifications (comma separated)"
                    className="rounded-xl border px-3.5 py-2 text-xs"
                  />
                </div>

          {/* SUB-TAB: CONTACT US */}
          {siteSubTab === 'contact' && siteForm?.contact && (
            <div className="max-w-3xl rounded-2xl bg-white p-6 border border-black/10 space-y-4">
              <div className="border-b pb-3">
                <h3 className="font-black text-base">Contact &amp; Concierge Page Content</h3>
                <p className="text-xs text-neutral-500">
                  Primary support email &amp; phone stay synced from the Configuration tab.
                </p>
              </div>
              <input
                value={siteForm.contact.heroEyebrow || ''}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    contact: { ...siteForm.contact, heroEyebrow: e.target.value },
                  })
                }
                placeholder="Eyebrow"
                className="w-full rounded-xl border px-3.5 py-2 text-xs uppercase"
              />
              <input
                value={siteForm.contact.heroTitle || ''}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    contact: { ...siteForm.contact, heroTitle: e.target.value },
                  })
                }
                placeholder="Contact Headline"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold"
              />
              <textarea
                rows={2}
                value={siteForm.contact.heroSubtitle || ''}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    contact: { ...siteForm.contact, heroSubtitle: e.target.value },
                  })
                }
                placeholder="Contact Intro"
                className="w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={siteForm.contact.studioAddress || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, studioAddress: e.target.value },
                    })
                  }
                  placeholder="Studio Address"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
                <input
                  value={siteForm.contact.studioHours || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, studioHours: e.target.value },
                    })
                  }
                  placeholder="Working Hours"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
                <input
                  value={siteForm.contact.pressEmail || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, pressEmail: e.target.value },
                    })
                  }
                  placeholder="Press Email"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
                <input
                  value={siteForm.contact.wholesaleEmail || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, wholesaleEmail: e.target.value },
                    })
                  }
                  placeholder="B2B / Wholesale Email"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
                <input
                  value={siteForm.contact.grievanceOfficerName || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, grievanceOfficerName: e.target.value },
                    })
                  }
                  placeholder="Grievance Officer Name"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
                <input
                  value={siteForm.contact.grievanceOfficerRole || ''}
                  onChange={(e) =>
                    setSiteForm({
                      ...siteForm,
                      contact: { ...siteForm.contact, grievanceOfficerRole: e.target.value },
                    })
                  }
                  placeholder="Grievance Officer Role"
                  className="rounded-xl border px-3.5 py-2.5 text-xs"
                />
              </div>
              <input
                value={siteForm.contact.responseSlaText || ''}
                onChange={(e) =>
                  setSiteForm({
                    ...siteForm,
                    contact: { ...siteForm.contact, responseSlaText: e.target.value },
                  })
                }
                placeholder="SLA Response Notice"
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs"
              />
            </div>
          )}
        </form>
      )}

      {/* 2. BLOG & INSIGHTS */}
      {activeTab === 'cms-articles' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">Blog &amp; Editorial Insights ({cmsData.articles.length})</h2>
              <p className="text-xs text-neutral-500">Manage stories displayed on /blog and /blog/[slug].</p>
            </div>
            <button
              onClick={openCreateArticle}
              className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Write Article
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cmsData.articles.map((art) => (
              <div
                key={art._id}
                className="rounded-2xl bg-white p-5 border border-black/10 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#E6EBE0] text-[#163C30] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {art.category}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        art.isPublished ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {art.isPublished ? 'Published' : 'Draft'}
                    </span>
                    {art.featured && (
                      <span className="rounded-full bg-amber-100 text-amber-800 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        Featured
                      </span>
                    )}
                    <span className="text-[11px] text-neutral-400">{art.readTimeMinutes} min read</span>
                  </div>
                  <h3 className="text-base font-black">{art.title}</h3>
                  <p className="text-xs text-neutral-600 line-clamp-2">{art.excerpt}</p>
                  <p className="text-[11px] text-neutral-400 font-mono">/blog/{art.slug}</p>
                </div>

                <div className="flex items-center justify-between border-t pt-3 text-xs font-bold">
                  <Link
                    href={`/blog/${art.slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 text-neutral-500 hover:text-black"
                  >
                    Preview <ExternalLink className="h-3 w-3" />
                  </Link>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => openEditArticle(art)}
                      className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteArticle(art._id)}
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

      {/* 3. CAREERS & JOBS */}
      {activeTab === 'cms-careers' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">Careers &amp; Open Roles ({cmsData.careers.length})</h2>
              <p className="text-xs text-neutral-500">Publish openings on /careers and track applicants.</p>
            </div>
            <button
              onClick={openCreateCareer}
              className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Post Job Opening
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cmsData.careers.map((job) => (
              <div key={job._id} className="rounded-2xl bg-white p-5 border border-black/10 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          job.isOpen ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                        }`}
                      >
                        {job.isOpen ? 'Accepting Applications' : 'Closed'}
                      </span>
                      <span className="text-xs font-bold text-neutral-500">{job.department}</span>
                    </div>
                    <h3 className="mt-1.5 text-base font-black">{job.title}</h3>
                    <p className="text-xs text-neutral-500">
                      {job.location} · {job.employmentType} · {job.experienceLevel}
                    </p>
                  </div>
                  <button
                    onClick={() => onSwitchTab('cms-applications')}
                    className="rounded-xl bg-[#F6F4EF] px-3 py-1.5 text-xs font-black text-[#163C30]"
                  >
                    {job.applicationCount || 0} Applicants
                  </button>
                </div>

                <p className="text-xs text-neutral-600 line-clamp-2">{job.summary}</p>

                <div className="flex items-center justify-between border-t pt-3 text-xs font-bold">
                  <span className="text-neutral-500">{job.salaryRange}</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => openEditCareer(job)}
                      className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                    >
                      <Edit3 className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button
                      onClick={() => handleDeleteCareer(job._id)}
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

      {/* 4. JOB APPLICATIONS */}
      {activeTab === 'cms-applications' && (
        <div className="rounded-2xl bg-white p-6 border border-black/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black">
              Candidate Applications ({cmsData.applications.length})
            </h2>
            <select
              value={appStatusFilter}
              onChange={(e) => setAppStatusFilter(e.target.value)}
              className="rounded-full border px-4 py-2 text-xs font-bold"
            >
              <option value="ALL">All Pipeline Stages</option>
              {APPLICATION_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {cmsData.applications.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              No candidate applications received yet.
            </p>
          ) : (
            <div className="space-y-3">
              {cmsData.applications
                .filter((app) => (appStatusFilter === 'ALL' ? true : app.status === appStatusFilter))
                .map((app) => (
                  <div key={app._id} className="rounded-2xl border p-4 space-y-3 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-black text-base">{app.applicantName}</h3>
                        <p className="text-xs text-neutral-500">
                          Applied for <strong>{app.jobTitle}</strong> · {app.email} · {app.phone}
                          {app.yearsOfExperience ? ` · ${app.yearsOfExperience} exp` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateApplication(app._id, e.target.value, app.adminNote)}
                          className="rounded-lg border px-2.5 py-1.5 text-xs font-bold"
                        >
                          {APPLICATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleDeleteApplication(app._id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {app.coverNote && (
                      <p className="text-xs bg-[#F8F9FA] p-3 rounded-xl text-neutral-700">
                        {app.coverNote}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex flex-wrap gap-3 text-xs font-bold">
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" /> Open Resume ↗
                        </a>
                        {app.linkedinUrl && (
                          <a
                            href={app.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                          >
                            <Globe className="h-3.5 w-3.5" /> LinkedIn ↗
                          </a>
                        )}
                        {app.portfolioUrl && (
                          <a
                            href={app.portfolioUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-neutral-700 hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" /> Portfolio ↗
                          </a>
                        )}
                      </div>

                      <input
                        defaultValue={app.adminNote || ''}
                        onBlur={(e) => handleUpdateApplication(app._id, app.status, e.target.value)}
                        placeholder="Add recruiter note..."
                        className="rounded-lg border px-3 py-1 text-xs w-64"
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* 5. PARTNERS & CLIENTS */}
      {activeTab === 'cms-partners' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">Clients, Suppliers &amp; Partners ({cmsData.partners.length})</h2>
              <p className="text-xs text-neutral-500">Displayed on /partners.</p>
            </div>
            <button
              onClick={openCreatePartner}
              className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Partner
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cmsData.partners.map((p) => (
              <div key={p._id} className="rounded-2xl bg-white p-5 border border-black/10 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {p.logoUrl ? (
                      <img
                        src={p.logoUrl}
                        alt={p.name}
                        className="h-12 w-12 rounded-xl object-contain bg-[#F6F4EF] p-1.5 border"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#163C30] text-[#D4AF37] font-black">
                        {p.name?.[0] || 'P'}
                      </div>
                    )}
                    <div>
                      <span className="rounded-full bg-[#E6EBE0] text-[#163C30] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                        {p.partnerType}
                      </span>
                      <h3 className="mt-1 font-black text-base">{p.name}</h3>
                      <p className="text-xs text-neutral-500">
                        {p.location || 'Global'} {p.highlightMetric ? `· ${p.highlightMetric}` : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                      p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-xs text-neutral-600">{p.summary}</p>
                <div className="flex justify-end gap-3 border-t pt-3 text-xs font-bold">
                  <button
                    onClick={() => openEditPartner(p)}
                    className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeletePartner(p._id)}
                    className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. TESTIMONIALS */}
      {activeTab === 'cms-testimonials' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">
                Customer Testimonials &amp; Reviews ({cmsData.testimonials.length})
              </h2>
              <p className="text-xs text-neutral-500">Displayed on /testimonials and Home highlights.</p>
            </div>
            <button
              onClick={openCreateTestimonial}
              className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" /> Add Review
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {cmsData.testimonials.map((t) => (
              <div key={t._id} className="rounded-2xl bg-white p-5 border border-black/10 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-1 text-[#D4AF37]">
                    {Array.from({ length: t.rating || 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    {t.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-bold">
                        <CheckCircle2 className="h-3 w-3" /> Verified
                      </span>
                    )}
                    {!t.isActive && (
                      <span className="rounded-full bg-neutral-200 text-neutral-600 px-2.5 py-0.5 text-[10px] font-bold">
                        Hidden
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-sm text-neutral-800 italic">“{t.quote}”</p>
                <div className="text-xs text-neutral-500">
                  <strong className="text-neutral-900">{t.customerName}</strong>
                  {t.customerTitle ? ` · ${t.customerTitle}` : ''}
                  {t.customerLocation ? ` · ${t.customerLocation}` : ''}
                  {t.productName ? <span className="block text-[#163C30] font-semibold mt-0.5">{t.productName}</span> : null}
                </div>
                <div className="flex justify-end gap-3 border-t pt-3 text-xs font-bold">
                  <button
                    onClick={() => openEditTestimonial(t)}
                    className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDeleteTestimonial(t._id)}
                    className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. FAQS */}
      {activeTab === 'cms-faqs' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black">FAQs &amp; Knowledge Base ({cmsData.faqs.length})</h2>
              <p className="text-xs text-neutral-500">Searchable accordions displayed on /faqs.</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={faqCategoryFilter}
                onChange={(e) => setFaqCategoryFilter(e.target.value)}
                className="rounded-full border px-4 py-2 text-xs font-bold bg-white"
              >
                <option value="ALL">All Categories</option>
                {FAQ_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                onClick={openCreateFaq}
                className="inline-flex items-center gap-2 rounded-full bg-[#163C30] px-5 py-2.5 text-xs font-bold text-white"
              >
                <Plus className="h-4 w-4" /> Add FAQ
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {cmsData.faqs
              .filter((f) => (faqCategoryFilter === 'ALL' ? true : f.category === faqCategoryFilter))
              .map((f) => (
                <div key={f._id} className="rounded-2xl bg-white p-5 border border-black/10 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#E6EBE0] text-[#163C30] px-2.5 py-0.5 text-[10px] font-bold uppercase">
                      {f.category}
                    </span>
                    <div className="flex items-center gap-3 text-xs font-bold">
                      <span className="text-neutral-400">Order: {f.displayOrder}</span>
                      <button
                        onClick={() => openEditFaq(f)}
                        className="inline-flex items-center gap-1 text-[#163C30] hover:underline"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteFaq(f._id)}
                        className="inline-flex items-center gap-1 text-rose-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                  <h3 className="text-sm font-black">{f.question}</h3>
                  <p className="text-xs text-neutral-600">{f.answer}</p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* MODAL: ARTICLE */}
      {articleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-[#163C30]" />
                {editingArticleId ? 'Edit Article' : 'Publish New Article'}
              </h2>
              <button onClick={() => setArticleModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveArticle} className="space-y-4 text-sm">
              <input
                required
                value={articleForm.title}
                onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                placeholder="Article Headline"
                className="w-full rounded-xl border px-3.5 py-2.5 font-bold"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={articleForm.slug}
                  onChange={(e) => setArticleForm({ ...articleForm, slug: e.target.value })}
                  placeholder="URL Slug (auto-generated if blank)"
                  className="rounded-xl border px-3.5 py-2.5 text-xs font-mono"
                />
                <select
                  value={articleForm.category}
                  onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5"
                >
                  {ARTICLE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={articleForm.excerpt}
                onChange={(e) => setArticleForm({ ...articleForm, excerpt: e.target.value })}
                placeholder="Short Summary / Excerpt"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <textarea
                required
                rows={7}
                value={articleForm.content}
                onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                placeholder="Full Article Content (supports ### Headings and paragraph breaks)"
                className="w-full rounded-xl border px-3.5 py-2.5 font-mono text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={articleForm.coverImage || ''}
                  onChange={(e) => setArticleForm({ ...articleForm, coverImage: e.target.value })}
                  placeholder="Cover Image URL"
                  className="sm:col-span-2 rounded-xl border px-3.5 py-2 text-xs"
                />
                <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-2 text-xs font-bold cursor-pointer hover:bg-neutral-50">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingKey === 'article-cover' ? 'Uploading...' : 'Upload Cover'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const url = await uploadToCloudinary(e.target.files?.[0], 'article-cover');
                      if (url) setArticleForm({ ...articleForm, coverImage: url });
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={articleForm.authorName}
                  onChange={(e) => setArticleForm({ ...articleForm, authorName: e.target.value })}
                  placeholder="Author Name"
                  className="rounded-xl border px-3.5 py-2 text-xs"
                />
                <input
                  value={articleForm.authorRole}
                  onChange={(e) => setArticleForm({ ...articleForm, authorRole: e.target.value })}
                  placeholder="Author Role"
                  className="rounded-xl border px-3.5 py-2 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={articleForm.readTimeMinutes}
                  onChange={(e) => setArticleForm({ ...articleForm, readTimeMinutes: e.target.value })}
                  placeholder="Read Time (min)"
                  className="rounded-xl border px-3.5 py-2 text-xs"
                />
              </div>
              <input
                value={articleForm.tagsText || ''}
                onChange={(e) => setArticleForm({ ...articleForm, tagsText: e.target.value })}
                placeholder="Tags (comma separated, e.g. Nopal Cactus, Care Guide)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs"
              />
              <div className="flex flex-wrap gap-6 text-xs font-bold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(articleForm.isPublished)}
                    onChange={(e) => setArticleForm({ ...articleForm, isPublished: e.target.checked })}
                  />
                  Published Live
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(articleForm.featured)}
                    onChange={(e) => setArticleForm({ ...articleForm, featured: e.target.checked })}
                  />
                  Featured Article
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingArticleId ? 'Update Article' : 'Publish Article'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CAREER */}
      {careerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-2xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-[#163C30]" />
                {editingCareerId ? 'Edit Job Opening' : 'Post New Job Opening'}
              </h2>
              <button onClick={() => setCareerModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCareer} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={careerForm.title}
                  onChange={(e) => setCareerForm({ ...careerForm, title: e.target.value })}
                  placeholder="Role Title"
                  className="rounded-xl border px-3.5 py-2.5 font-bold"
                />
                <input
                  required
                  value={careerForm.department}
                  onChange={(e) => setCareerForm({ ...careerForm, department: e.target.value })}
                  placeholder="Department (e.g. Design & Atelier)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  required
                  value={careerForm.location}
                  onChange={(e) => setCareerForm({ ...careerForm, location: e.target.value })}
                  placeholder="Location"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <select
                  value={careerForm.employmentType}
                  onChange={(e) => setCareerForm({ ...careerForm, employmentType: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5"
                >
                  {['Full-time', 'Part-time', 'Contract', 'Internship'].map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  value={careerForm.experienceLevel}
                  onChange={(e) => setCareerForm({ ...careerForm, experienceLevel: e.target.value })}
                  placeholder="Experience (e.g. 2–5 Years)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  value={careerForm.salaryRange}
                  onChange={(e) => setCareerForm({ ...careerForm, salaryRange: e.target.value })}
                  placeholder="Compensation Range"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <textarea
                required
                rows={3}
                value={careerForm.summary}
                onChange={(e) => setCareerForm({ ...careerForm, summary: e.target.value })}
                placeholder="Role Summary"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <textarea
                rows={4}
                value={careerForm.responsibilitiesText}
                onChange={(e) => setCareerForm({ ...careerForm, responsibilitiesText: e.target.value })}
                placeholder="Key Responsibilities (one per line)"
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs"
              />
              <textarea
                rows={4}
                value={careerForm.requirementsText}
                onChange={(e) => setCareerForm({ ...careerForm, requirementsText: e.target.value })}
                placeholder="Requirements / Qualifications (one per line)"
                className="w-full rounded-xl border px-3.5 py-2.5 text-xs"
              />
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(careerForm.isOpen)}
                  onChange={(e) => setCareerForm({ ...careerForm, isOpen: e.target.checked })}
                />
                Position Open for Applications
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingCareerId ? 'Update Role' : 'Publish Role'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: PARTNER */}
      {partnerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black">
                {editingPartnerId ? 'Edit Partner / Client' : 'Add Partner / Client'}
              </h2>
              <button onClick={() => setPartnerModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePartner} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={partnerForm.name}
                  onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })}
                  placeholder="Organization Name"
                  className="rounded-xl border px-3.5 py-2.5 font-bold"
                />
                <select
                  value={partnerForm.partnerType}
                  onChange={(e) => setPartnerForm({ ...partnerForm, partnerType: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5"
                >
                  {PARTNER_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <input
                  value={partnerForm.location}
                  onChange={(e) => setPartnerForm({ ...partnerForm, location: e.target.value })}
                  placeholder="Location (e.g. Mumbai / Mexico)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  value={partnerForm.highlightMetric}
                  onChange={(e) => setPartnerForm({ ...partnerForm, highlightMetric: e.target.value })}
                  placeholder="Highlight Badge (e.g. USDA Bio-Based)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <textarea
                required
                rows={3}
                value={partnerForm.summary}
                onChange={(e) => setPartnerForm({ ...partnerForm, summary: e.target.value })}
                placeholder="Collaboration Summary"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  value={partnerForm.logoUrl || ''}
                  onChange={(e) => setPartnerForm({ ...partnerForm, logoUrl: e.target.value })}
                  placeholder="Logo Image URL"
                  className="sm:col-span-2 rounded-xl border px-3.5 py-2 text-xs"
                />
                <label className="flex items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-2 text-xs font-bold cursor-pointer hover:bg-neutral-50">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingKey === 'partner-logo' ? '...' : 'Upload Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const url = await uploadToCloudinary(e.target.files?.[0], 'partner-logo');
                      if (url) setPartnerForm({ ...partnerForm, logoUrl: url });
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  value={partnerForm.websiteUrl || ''}
                  onChange={(e) => setPartnerForm({ ...partnerForm, websiteUrl: e.target.value })}
                  placeholder="Website URL (optional)"
                  className="rounded-xl border px-3.5 py-2 text-xs"
                />
                <input
                  type="number"
                  value={partnerForm.displayOrder}
                  onChange={(e) => setPartnerForm({ ...partnerForm, displayOrder: e.target.value })}
                  placeholder="Sort Order"
                  className="rounded-xl border px-3.5 py-2 text-xs"
                />
              </div>
              <div className="flex gap-6 text-xs font-bold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(partnerForm.isActive)}
                    onChange={(e) => setPartnerForm({ ...partnerForm, isActive: e.target.checked })}
                  />
                  Visible on Site
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(partnerForm.featured)}
                    onChange={(e) => setPartnerForm({ ...partnerForm, featured: e.target.checked })}
                  />
                  Featured Alliance
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingPartnerId ? 'Update Partner' : 'Save Partner'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TESTIMONIAL */}
      {testimonialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black">
                {editingTestimonialId ? 'Edit Customer Review' : 'Add Customer Review'}
              </h2>
              <button onClick={() => setTestimonialModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTestimonial} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  value={testimonialForm.customerName}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, customerName: e.target.value })
                  }
                  placeholder="Customer Name"
                  className="rounded-xl border px-3.5 py-2.5 font-bold"
                />
                <input
                  value={testimonialForm.customerLocation}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, customerLocation: e.target.value })
                  }
                  placeholder="City (e.g. Mumbai, IN)"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  value={testimonialForm.customerTitle}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, customerTitle: e.target.value })
                  }
                  placeholder="Profession / Collector Title"
                  className="rounded-xl border px-3.5 py-2.5"
                />
                <input
                  value={testimonialForm.productName}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, productName: e.target.value })
                  }
                  placeholder="Product Reviewed"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <textarea
                required
                rows={3}
                value={testimonialForm.quote}
                onChange={(e) => setTestimonialForm({ ...testimonialForm, quote: e.target.value })}
                placeholder="Customer Quote"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold uppercase text-neutral-500">Rating (1–5)</label>
                  <select
                    value={testimonialForm.rating}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, rating: Number(e.target.value) })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Stars
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-neutral-500">Sort Order</label>
                  <input
                    type="number"
                    value={testimonialForm.displayOrder}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, displayOrder: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border px-3 py-2"
                  />
                </div>
              </div>
              <div className="flex flex-wrap gap-5 text-xs font-bold">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(testimonialForm.verifiedPurchase)}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, verifiedPurchase: e.target.checked })
                    }
                  />
                  Verified Buyer
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(testimonialForm.featured)}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, featured: e.target.checked })
                    }
                  />
                  Featured
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(testimonialForm.isActive)}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, isActive: e.target.checked })
                    }
                  />
                  Visible
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingTestimonialId ? 'Update Review' : 'Save Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: FAQ */}
      {faqModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-black flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-[#163C30]" />
                {editingFaqId ? 'Edit FAQ' : 'Add FAQ'}
              </h2>
              <button onClick={() => setFaqModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveFaq} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={faqForm.category}
                  onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                  className="rounded-xl border px-3.5 py-2.5"
                >
                  {FAQ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  value={faqForm.displayOrder}
                  onChange={(e) => setFaqForm({ ...faqForm, displayOrder: e.target.value })}
                  placeholder="Display Order"
                  className="rounded-xl border px-3.5 py-2.5"
                />
              </div>
              <input
                required
                value={faqForm.question}
                onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                placeholder="Question"
                className="w-full rounded-xl border px-3.5 py-2.5 font-bold"
              />
              <textarea
                required
                rows={4}
                value={faqForm.answer}
                onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                placeholder="Clear, concise answer"
                className="w-full rounded-xl border px-3.5 py-2.5"
              />
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(faqForm.isActive)}
                  onChange={(e) => setFaqForm({ ...faqForm, isActive: e.target.checked })}
                />
                Visible on /faqs
              </label>
              <button
                type="submit"
                className="w-full rounded-full bg-[#163C30] py-3.5 text-xs font-bold uppercase tracking-widest text-white"
              >
                {editingFaqId ? 'Update FAQ' : 'Publish FAQ'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}