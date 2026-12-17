// server/src/models/SiteContent.js
const mongoose = require('mongoose');

const siteContentSchema = new mongoose.Schema(
  {
    home: {
      announcementEnabled: { type: Boolean, default: true },
      announcementText: {
        type: String,
        default: 'Complimentary Express Shipping above ₹999 · Use code EARTH10 for 10% off your first carry',
      },
      announcementLinkText: { type: String, default: 'Explore Collection' },
      announcementLinkHref: { type: String, default: '/collection' },
      heroEyebrow: { type: String, default: 'PLANT-BASED ATELIER · LUXURY · CONSCIOUS · TIMELESS' },
      heroHeadline: { type: String, default: 'Botanical Leather Carry,' },
      heroItalicAccent: { type: String, default: 'Crafted to Outlast.' },
      heroSubheadline: {
        type: String,
        default:
          'Architectural carry goods sculpted from Nopal Cactus, Apple Skin, Piñatex Pineapple & Cork, and Corn bio-leather—with full component transparency.',
      },
      heroPrimaryCtaLabel: { type: String, default: 'Explore the Collection' },
      heroPrimaryCtaHref: { type: String, default: '/collection' },
      heroSecondaryCtaLabel: { type: String, default: 'Material Science' },
      heroSecondaryCtaHref: { type: String, default: '/know-leathers' },
      visionEyebrow: { type: String, default: 'OUR MATERIAL MANIFESTO' },
      visionTitle: { type: String, default: 'Zero Animal Hide. Zero Greenwashing.' },
      visionDescription: {
        type: String,
        default:
          'Every TEROVA piece and vetted partner creation discloses its exact exterior bio-skin, backing textile, recycled lining, and solid brass or zinc hardware.',
      },
      visionStats: {
        type: [
          {
            value: { type: String, required: true },
            label: { type: String, required: true },
          },
        ],
        default: [
          { value: '100%', label: 'Animal-Free Bio-Leathers' },
          { value: '78%', label: 'Lower Carbon Footprint vs Calfskin' },
          { value: '4+', label: 'Traceable Botanical Origins' },
        ],
      },
      midBannerEyebrow: { type: String, default: 'CURATED MULTI-VENDOR ATELIER' },
      midBannerTitle: { type: String, default: 'Designed for Slow Travel & Daily Rituals' },
      midBannerSubtitle: {
        type: String,
        default:
          'Independent plant-based artisans and flagship TEROVA silhouettes united under one uncompromising material standard.',
      },
    },
    about: {
      heroEyebrow: { type: String, default: 'OUR STORY · EST. INDIA' },
      heroTitle: { type: String, default: 'Replacing Hide Without Compromising Heritage.' },
      heroSubtitle: {
        type: String,
        default:
          'TEROVA (formerly Verdant Hide) began with one obsession: proving agricultural waste and botanical fibers can outperform traditional leather in patina, structure, and longevity.',
      },
      storyParagraphs: {
        type: [String],
        default: [
          'Traditional tanneries consume vast freshwater reserves and rely on chromium salts, while conventional polyurethane synthetics shed microplastics within seasons. We set out to bridge the gap with next-generation plant leathers.',
          'Today, TEROVA operates both as an in-house design studio and a rigorously audited multi-vendor marketplace—giving conscious makers across India and beyond a curated stage built on verified component breakdowns.',
        ],
      },
      milestones: {
        type: [
          {
            year: { type: String, required: true },
            title: { type: String, required: true },
            description: { type: String, required: true },
          },
        ],
        default: [
          {
            year: '2024',
            title: 'Material R&D & Prototype Atelier',
            description:
              'Tested 19 plant-based substrates across Indian monsoon humidity before locking in Nopal Cactus, Apple Skin, and Cork-Piñatex blends.',
          },
          {
            year: '2025',
            title: 'Anti-Greenwashing Component Ledger',
            description:
              'Launched mandatory exterior, backing, lining, and hardware disclosure on every single product page.',
          },
          {
            year: '2026',
            title: 'Rebrand to TEROVA & Multi-Vendor Marketplace',
            description:
              'Expanded into a full D2C & vetted artisan platform with real-time traceability and native mobile experiences.',
          },
        ],
      },
      achievements: {
        type: [
          {
            metric: { type: String, required: true },
            label: { type: String, required: true },
            detail: { type: String, default: '' },
          },
        ],
        default: [
          { metric: '12,000+', label: 'Conscious Carries Delivered', detail: 'Across 24 Indian states' },
          { metric: '100%', label: 'Component Transparency', detail: 'Zero hidden virgin PVC' },
          { metric: '4.9 ★', label: 'Verified Collector Rating', detail: 'Tested for daily durability' },
          { metric: '18+', label: 'Vetted Bio-Material Artisans', detail: 'KYC & material audited' },
        ],
      },
      team: {
        type: [
          {
            name: { type: String, required: true },
            role: { type: String, required: true },
            bio: { type: String, default: '' },
            imageUrl: { type: String, default: '' },
            linkedinUrl: { type: String, default: '' },
          },
        ],
        default: [
          {
            name: 'Aarav Kulkarni',
            role: 'Founder & Creative Director',
            bio: 'Industrial designer focused on architectural silhouettes and zero-hide heirloom hardware.',
            imageUrl: '',
            linkedinUrl: '',
          },
          {
            name: 'Meera Deshmukh',
            role: 'Head of Material Science & Vendor Audits',
            bio: 'Textile engineer overseeing botanical substrate abrasion testing and partner compliance.',
            imageUrl: '',
            linkedinUrl: '',
          },
          {
            name: 'Rohan Nair',
            role: 'Director of Operations & Craft',
            bio: 'Leads ethical workshop partnerships, small-batch quality control, and circular repair programs.',
            imageUrl: '',
            linkedinUrl: '',
          },
        ],
      },
    },
    contact: {
      heroEyebrow: { type: String, default: 'CONCIERGE & GRIEVANCE DESK' },
      heroTitle: { type: String, default: 'Speak With Our Atelier.' },
      heroSubtitle: {
        type: String,
        default:
          'Whether you need order assistance, custom corporate gifting, material samples, or vendor onboarding support, our desk responds within 24 business hours.',
      },
      studioAddress: {
        type: String,
        default: 'TEROVA Design Atelier, Lower Parel, Mumbai, Maharashtra 400013, India',
      },
      studioHours: { type: String, default: 'Monday – Saturday · 10:00 AM to 6:30 PM IST' },
      pressEmail: { type: String, default: 'press@terova.in' },
      wholesaleEmail: { type: String, default: 'partners@terova.in' },
      grievanceOfficerName: { type: String, default: 'Compliance & Grievance Desk' },
      grievanceOfficerRole: { type: String, default: 'Nodal Officer (Consumer Protection & DPDP Act 2023)' },
      responseSlaText: { type: String, default: 'Ticket acknowledgement within 4 hours · Resolution within 48 hours' },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteContent', siteContentSchema);