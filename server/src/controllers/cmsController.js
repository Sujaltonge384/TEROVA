// server/src/controllers/cmsController.js
const mongoose = require('mongoose');
const cloudinary = require('cloudinary').v2;
const Article = require('../models/Article');
const Career = require('../models/Career');
const JobApplication = require('../models/JobApplication');
const Partner = require('../models/Partner');
const Testimonial = require('../models/Testimonial');
const Faq = require('../models/Faq');
const SiteContent = require('../models/SiteContent');
const StoreConfig = require('../models/StoreConfig');
const asyncHandler = require('../utils/asyncHandler');
const { logAudit } = require('../utils/audit');
const { seedCmsData } = require('../utils/seedCms');

const slugify = (text = '') =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

const assertValidId = (id, label = 'Record') => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw Object.assign(new Error(`Invalid ${label} ID`), { statusCode: 400 });
  }
};

const pick = (obj = {}, keys = []) => {
  const out = {};
  for (const k of keys) {
    if (obj[k] !== undefined) out[k] = obj[k];
  }
  return out;
};

const ARTICLE_FIELDS = [
  'title',
  'slug',
  'excerpt',
  'content',
  'category',
  'coverImage',
  'authorName',
  'authorRole',
  'tags',
  'readTimeMinutes',
  'featured',
  'isPublished',
  'publishedAt',
];

const CAREER_FIELDS = [
  'title',
  'slug',
  'department',
  'location',
  'employmentType',
  'experienceLevel',
  'salaryRange',
  'summary',
  'responsibilities',
  'requirements',
  'isOpen',
];

const PARTNER_FIELDS = [
  'name',
  'partnerType',
  'logoUrl',
  'websiteUrl',
  'location',
  'summary',
  'highlightMetric',
  'featured',
  'displayOrder',
  'isActive',
];

const TESTIMONIAL_FIELDS = [
  'customerName',
  'customerLocation',
  'customerTitle',
  'productName',
  'rating',
  'quote',
  'avatarUrl',
  'verifiedPurchase',
  'featured',
  'displayOrder',
  'isActive',
];

const FAQ_FIELDS = ['question', 'answer', 'category', 'displayOrder', 'isActive'];

const HOME_FIELDS = [
  'announcementEnabled',
  'announcementText',
  'announcementLinkText',
  'announcementLinkHref',
  'heroEyebrow',
  'heroHeadline',
  'heroItalicAccent',
  'heroSubheadline',
  'heroPrimaryCtaLabel',
  'heroPrimaryCtaHref',
  'heroSecondaryCtaLabel',
  'heroSecondaryCtaHref',
  'visionEyebrow',
  'visionTitle',
  'visionDescription',
  'visionStats',
  'midBannerEyebrow',
  'midBannerTitle',
  'midBannerSubtitle',
];

const ABOUT_FIELDS = [
  'heroEyebrow',
  'heroTitle',
  'heroSubtitle',
  'storyParagraphs',
  'mission',
  'vision',
  'coreValues',
  'whatWeDo',
  'uspPoints',
  'milestones',
  'achievements',
  'certifications',
  'team',
  'businessApproach',
  'futureGoals',
  'ctaTitle',
  'ctaSubtitle',
];

const CONTACT_FIELDS = [
  'heroEyebrow',
  'heroTitle',
  'heroSubtitle',
  'studioAddress',
  'studioHours',
  'pressEmail',
  'wholesaleEmail',
  'grievanceOfficerName',
  'grievanceOfficerRole',
  'responseSlaText',
];

// ==========================================
// PUBLIC ENDPOINTS
// ==========================================

exports.getPublicSiteContent = asyncHandler(async (req, res) => {
  let [siteContent, storeConfig] = await Promise.all([
    SiteContent.findOne(),
    StoreConfig.findOne(),
  ]);

  if (!siteContent) siteContent = await SiteContent.create({});
  if (!storeConfig) storeConfig = await StoreConfig.create({});

  res.json({
    success: true,
    siteContent,
    storeMeta: {
      brandName: storeConfig.brandName || 'TEROVA',
      legalEntityName: storeConfig.legalEntityName || 'TEROVA Atelier',
      registeredAddress: storeConfig.registeredAddress || '',
      gstin: storeConfig.gstin || '',
      supportEmail: storeConfig.supportEmail,
      supportPhone: storeConfig.supportPhone,
      grievanceOfficer: storeConfig.grievanceOfficer,
      grievanceEmail: storeConfig.grievanceEmail || 'grievance@terova.in',
      freeShippingThreshold: storeConfig.freeShippingThreshold,
      flatShippingFee: storeConfig.flatShippingFee,
      returnWindowDays: storeConfig.returnWindowDays,
      codEnabled: storeConfig.codEnabled,
      razorpayEnabled: storeConfig.razorpayEnabled,
    },
  });
});

exports.getPublicArticles = asyncHandler(async (req, res) => {
  const { category, search, featured } = req.query;
  const query = { isPublished: true };

  if (category && category !== 'All') query.category = String(category);
  if (featured === 'true') query.featured = true;
  if (search) {
    const regex = new RegExp(
      String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    query.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  const articles = await Article.find(query)
    .select('-content')
    .sort({ featured: -1, publishedAt: -1, createdAt: -1 });

  res.json({ success: true, articles });
});

exports.getPublicArticleBySlug = asyncHandler(async (req, res) => {
  const article = await Article.findOne({
    slug: String(req.params.slug || '').toLowerCase(),
    isPublished: true,
  });

  if (!article) {
    throw Object.assign(new Error('Article not found'), { statusCode: 404 });
  }

  const related = await Article.find({
    _id: { $ne: article._id },
    isPublished: true,
    category: article.category,
  })
    .select('-content')
    .sort({ publishedAt: -1 })
    .limit(3);

  res.json({ success: true, article, related });
});

exports.getPublicCareers = asyncHandler(async (req, res) => {
  const { department, employmentType } = req.query;
  const query = { isOpen: true };
  if (department && department !== 'All') query.department = String(department);
  if (employmentType && employmentType !== 'All') {
    query.employmentType = String(employmentType);
  }

  const careers = await Career.find(query).sort({ createdAt: -1 });
  res.json({ success: true, careers });
});

exports.uploadCandidateResume = asyncHandler(async (req, res) => {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    throw Object.assign(
      new Error('Cloud upload is not configured. Please paste a Google Drive / Dropbox resume link.'),
      { statusCode: 400 }
    );
  }

  if (!req.file) {
    throw Object.assign(new Error('Please attach a PDF, DOC, or DOCX resume file'), {
      statusCode: 400,
    });
  }

  const buf = req.file.buffer;
  const isPdf = buf.length >= 5 && buf.toString('ascii', 0, 5) === '%PDF-';
  const isDoc =
    buf.length >= 4 &&
    buf[0] === 0xd0 &&
    buf[1] === 0xcf &&
    buf[2] === 0x11 &&
    buf[3] === 0xe0;
  const isDocx =
    buf.length >= 4 &&
    buf[0] === 0x50 &&
    buf[1] === 0x4b &&
    buf[2] === 0x03 &&
    buf[3] === 0x04;

  if (!isPdf && !isDoc && !isDocx) {
    throw Object.assign(
      new Error('Invalid resume binary. Only genuine PDF, DOC, or DOCX files are allowed.'),
      { statusCode: 400 }
    );
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const result = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'terova/resumes', resource_type: 'auto' },
      (error, resUpload) => {
        if (error) reject(error);
        else resolve(resUpload);
      }
    );
    stream.end(req.file.buffer);
  });

  res.status(201).json({ success: true, url: result.secure_url });
});

exports.applyToCareer = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Career');

  const career = await Career.findById(req.params.id);
  if (!career || !career.isOpen) {
    throw Object.assign(new Error('This position is no longer accepting applications'), {
      statusCode: 404,
    });
  }

  const {
    applicantName,
    email,
    phone,
    linkedinUrl,
    portfolioUrl,
    resumeUrl,
    yearsOfExperience,
    coverNote,
  } = req.body;

  if (!applicantName?.trim() || !email?.trim() || !phone?.trim() || !resumeUrl?.trim()) {
    throw Object.assign(
      new Error('Name, email, phone, and resume link/file are required'),
      { statusCode: 400 }
    );
  }

  const application = await JobApplication.create({
    career: career._id,
    jobTitle: career.title,
    applicantName: String(applicantName).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    linkedinUrl: linkedinUrl ? String(linkedinUrl).trim() : '',
    portfolioUrl: portfolioUrl ? String(portfolioUrl).trim() : '',
    resumeUrl: String(resumeUrl).trim(),
    yearsOfExperience: yearsOfExperience ? String(yearsOfExperience).trim() : '',
    coverNote: coverNote ? String(coverNote).trim() : '',
  });

  await Career.findByIdAndUpdate(career._id, { $inc: { applicationCount: 1 } });

  res.status(201).json({
    success: true,
    message: `Application received for ${career.title}. Our talent team will be in touch.`,
    applicationId: application._id,
  });
});

exports.getPublicPartners = asyncHandler(async (req, res) => {
  const { partnerType } = req.query;
  const query = { isActive: true };
  if (partnerType && partnerType !== 'All') query.partnerType = String(partnerType);

  const partners = await Partner.find(query).sort({ featured: -1, displayOrder: 1, createdAt: -1 });
  res.json({ success: true, partners });
});

exports.getPublicTestimonials = asyncHandler(async (req, res) => {
  const { featured } = req.query;
  const query = { isActive: true };
  if (featured === 'true') query.featured = true;

  const testimonials = await Testimonial.find(query).sort({
    featured: -1,
    displayOrder: 1,
    createdAt: -1,
  });
  res.json({ success: true, testimonials });
});

exports.getPublicFaqs = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const query = { isActive: true };
  if (category && category !== 'All') query.category = String(category);
  if (search) {
    const regex = new RegExp(
      String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'i'
    );
    query.$or = [{ question: regex }, { answer: regex }];
  }

  const faqs = await Faq.find(query).sort({ category: 1, displayOrder: 1, createdAt: 1 });
  res.json({ success: true, faqs });
});

// ==========================================
// ADMIN CMS ENDPOINTS (protect + adminOnly)
// ==========================================

exports.getAdminCmsOverview = asyncHandler(async (req, res) => {
  let [siteContent, articles, careers, applications, partners, testimonials, faqs] =
    await Promise.all([
      SiteContent.findOne(),
      Article.find().sort({ createdAt: -1 }),
      Career.find().sort({ createdAt: -1 }),
      JobApplication.find().populate('career', 'title department location').sort({ createdAt: -1 }),
      Partner.find().sort({ displayOrder: 1, createdAt: -1 }),
      Testimonial.find().sort({ displayOrder: 1, createdAt: -1 }),
      Faq.find().sort({ category: 1, displayOrder: 1, createdAt: 1 }),
    ]);

  if (!siteContent) siteContent = await SiteContent.create({});

  res.json({
    success: true,
    siteContent,
    articles,
    careers,
    applications,
    partners,
    testimonials,
    faqs,
  });
});

exports.updateSiteContent = asyncHandler(async (req, res) => {
  let siteContent = await SiteContent.findOne();
  if (!siteContent) {
    siteContent = new SiteContent();
  }

  const updatedSections = [];
  if (req.body.home && typeof req.body.home === 'object') {
    siteContent.home = { ...siteContent.home.toObject(), ...pick(req.body.home, HOME_FIELDS) };
    updatedSections.push('home');
  }
  if (req.body.about && typeof req.body.about === 'object') {
    siteContent.about = { ...siteContent.about.toObject(), ...pick(req.body.about, ABOUT_FIELDS) };
    updatedSections.push('about');
  }
  if (req.body.contact && typeof req.body.contact === 'object') {
    siteContent.contact = {
      ...siteContent.contact.toObject(),
      ...pick(req.body.contact, CONTACT_FIELDS),
    };
    updatedSections.push('contact');
  }

  await siteContent.save();

  await logAudit({
    req,
    action: 'CMS_SITE_UPDATE',
    entity: 'SiteContent',
    entityId: siteContent._id,
    summary: `Updated website CMS sections (${updatedSections.join(', ') || 'none'})`,
  });

  res.json({ success: true, siteContent });
});

// --- Articles ---
exports.createArticle = asyncHandler(async (req, res) => {
  const payload = pick(req.body, ARTICLE_FIELDS);
  payload.slug = slugify(payload.slug || payload.title);

  const existing = await Article.findOne({ slug: payload.slug });
  if (existing) {
    payload.slug = `${payload.slug}-${Date.now().toString().slice(-4)}`;
  }

  const article = await Article.create(payload);

  await logAudit({
    req,
    action: 'CMS_ARTICLE_CREATE',
    entity: 'Article',
    entityId: article._id,
    summary: `Created article "${article.title}" (${article.isPublished ? 'Published' : 'Draft'})`,
  });

  res.status(201).json({ success: true, article });
});

exports.updateArticle = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Article');
  const payload = pick(req.body, ARTICLE_FIELDS);
  if (payload.slug) payload.slug = slugify(payload.slug);

  const article = await Article.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!article) throw Object.assign(new Error('Article not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_ARTICLE_UPDATE',
    entity: 'Article',
    entityId: article._id,
    summary: `Updated article "${article.title}"`,
  });

  res.json({ success: true, article });
});

exports.deleteArticle = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Article');
  const article = await Article.findByIdAndDelete(req.params.id);
  if (!article) throw Object.assign(new Error('Article not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_ARTICLE_DELETE',
    entity: 'Article',
    entityId: req.params.id,
    summary: `Deleted article "${article.title}"`,
  });

  res.json({ success: true, message: 'Article deleted' });
});

// --- Careers ---
exports.createCareer = asyncHandler(async (req, res) => {
  const payload = pick(req.body, CAREER_FIELDS);
  payload.slug = slugify(payload.slug || payload.title);

  const existing = await Career.findOne({ slug: payload.slug });
  if (existing) {
    payload.slug = `${payload.slug}-${Date.now().toString().slice(-4)}`;
  }

  const career = await Career.create(payload);

  await logAudit({
    req,
    action: 'CMS_CAREER_CREATE',
    entity: 'Career',
    entityId: career._id,
    summary: `Posted job "${career.title}" (${career.department})`,
  });

  res.status(201).json({ success: true, career });
});

exports.updateCareer = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Career');
  const payload = pick(req.body, CAREER_FIELDS);
  if (payload.slug) payload.slug = slugify(payload.slug);

  const career = await Career.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });
  if (!career) throw Object.assign(new Error('Job posting not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_CAREER_UPDATE',
    entity: 'Career',
    entityId: career._id,
    summary: `Updated job "${career.title}" (isOpen=${career.isOpen})`,
  });

  res.json({ success: true, career });
});

exports.deleteCareer = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Career');
  const career = await Career.findByIdAndDelete(req.params.id);
  if (!career) throw Object.assign(new Error('Job posting not found'), { statusCode: 404 });

  await JobApplication.deleteMany({ career: career._id });

  await logAudit({
    req,
    action: 'CMS_CAREER_DELETE',
    entity: 'Career',
    entityId: req.params.id,
    summary: `Deleted job "${career.title}" and linked applications`,
  });

  res.json({ success: true, message: 'Job posting deleted' });
});

// --- Job Applications ---
exports.updateApplicationStatus = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Application');
  const { status, adminNote } = req.body;

  const application = await JobApplication.findByIdAndUpdate(
    req.params.id,
    { status, adminNote },
    { new: true, runValidators: true }
  ).populate('career', 'title department location');

  if (!application) throw Object.assign(new Error('Application not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_APPLICATION_UPDATE',
    entity: 'JobApplication',
    entityId: application._id,
    summary: `Candidate ${application.applicantName} (${application.jobTitle}) moved to ${status}`,
  });

  res.json({ success: true, application });
});

exports.deleteApplication = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Application');
  const application = await JobApplication.findByIdAndDelete(req.params.id);
  if (!application) throw Object.assign(new Error('Application not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_APPLICATION_DELETE',
    entity: 'JobApplication',
    entityId: req.params.id,
    summary: `Removed application from ${application.applicantName}`,
  });

  res.json({ success: true, message: 'Application deleted' });
});

// --- Partners ---
exports.createPartner = asyncHandler(async (req, res) => {
  const partner = await Partner.create(pick(req.body, PARTNER_FIELDS));

  await logAudit({
    req,
    action: 'CMS_PARTNER_CREATE',
    entity: 'Partner',
    entityId: partner._id,
    summary: `Added partner "${partner.name}" (${partner.partnerType})`,
  });

  res.status(201).json({ success: true, partner });
});

exports.updatePartner = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Partner');
  const partner = await Partner.findByIdAndUpdate(
    req.params.id,
    pick(req.body, PARTNER_FIELDS),
    { new: true, runValidators: true }
  );
  if (!partner) throw Object.assign(new Error('Partner not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_PARTNER_UPDATE',
    entity: 'Partner',
    entityId: partner._id,
    summary: `Updated partner "${partner.name}"`,
  });

  res.json({ success: true, partner });
});

exports.deletePartner = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Partner');
  const partner = await Partner.findByIdAndDelete(req.params.id);
  if (!partner) throw Object.assign(new Error('Partner not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_PARTNER_DELETE',
    entity: 'Partner',
    entityId: req.params.id,
    summary: `Deleted partner "${partner.name}"`,
  });

  res.json({ success: true, message: 'Partner deleted' });
});

// --- Testimonials ---
exports.createTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.create(pick(req.body, TESTIMONIAL_FIELDS));

  await logAudit({
    req,
    action: 'CMS_TESTIMONIAL_CREATE',
    entity: 'Testimonial',
    entityId: testimonial._id,
    summary: `Added review from "${testimonial.customerName}" (${testimonial.rating}★)`,
  });

  res.status(201).json({ success: true, testimonial });
});

exports.updateTestimonial = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Testimonial');
  const testimonial = await Testimonial.findByIdAndUpdate(
    req.params.id,
    pick(req.body, TESTIMONIAL_FIELDS),
    { new: true, runValidators: true }
  );
  if (!testimonial) throw Object.assign(new Error('Testimonial not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_TESTIMONIAL_UPDATE',
    entity: 'Testimonial',
    entityId: testimonial._id,
    summary: `Updated review from "${testimonial.customerName}"`,
  });

  res.json({ success: true, testimonial });
});

exports.deleteTestimonial = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'Testimonial');
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id);
  if (!testimonial) throw Object.assign(new Error('Testimonial not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_TESTIMONIAL_DELETE',
    entity: 'Testimonial',
    entityId: req.params.id,
    summary: `Deleted review from "${testimonial.customerName}"`,
  });

  res.json({ success: true, message: 'Testimonial deleted' });
});

// --- FAQs ---
exports.createFaq = asyncHandler(async (req, res) => {
  const faq = await Faq.create(pick(req.body, FAQ_FIELDS));

  await logAudit({
    req,
    action: 'CMS_FAQ_CREATE',
    entity: 'Faq',
    entityId: faq._id,
    summary: `Added FAQ in ${faq.category}: "${faq.question.slice(0, 50)}"`,
  });

  res.status(201).json({ success: true, faq });
});

exports.updateFaq = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'FAQ');
  const faq = await Faq.findByIdAndUpdate(
    req.params.id,
    pick(req.body, FAQ_FIELDS),
    { new: true, runValidators: true }
  );
  if (!faq) throw Object.assign(new Error('FAQ not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_FAQ_UPDATE',
    entity: 'Faq',
    entityId: faq._id,
    summary: `Updated FAQ "${faq.question.slice(0, 50)}"`,
  });

  res.json({ success: true, faq });
});

exports.deleteFaq = asyncHandler(async (req, res) => {
  assertValidId(req.params.id, 'FAQ');
  const faq = await Faq.findByIdAndDelete(req.params.id);
  if (!faq) throw Object.assign(new Error('FAQ not found'), { statusCode: 404 });

  await logAudit({
    req,
    action: 'CMS_FAQ_DELETE',
    entity: 'Faq',
    entityId: req.params.id,
    summary: `Deleted FAQ "${faq.question.slice(0, 50)}"`,
  });

  res.json({ success: true, message: 'FAQ deleted' });
});

// --- Safe Starter Seed Trigger ---
exports.seedCmsStarterData = asyncHandler(async (req, res) => {
  const summary = await seedCmsData();

  await logAudit({
    req,
    action: 'CMS_SEED',
    entity: 'CMS',
    summary: `Seeded starter CMS records (${JSON.stringify(summary)})`,
  });

  res.json({ success: true, message: 'Starter CMS content synced', summary });
});