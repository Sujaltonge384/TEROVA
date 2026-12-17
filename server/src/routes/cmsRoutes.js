// server/src/routes/cmsRoutes.js
const router = require('express').Router();
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const {
  protect,
  adminOnly,
  superAdminOnly,
  requireDepartment,
} = require('../middleware/authMiddleware');
const {
  getPublicSiteContent,
  getPublicArticles,
  getPublicArticleBySlug,
  getPublicCareers,
  uploadCandidateResume,
  applyToCareer,
  getPublicPartners,
  getPublicTestimonials,
  getPublicFaqs,
  getAdminCmsOverview,
  updateSiteContent,
  createArticle,
  updateArticle,
  deleteArticle,
  createCareer,
  updateCareer,
  deleteCareer,
  updateApplicationStatus,
  deleteApplication,
  createPartner,
  updatePartner,
  deletePartner,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  createFaq,
  updateFaq,
  deleteFaq,
  seedCmsStarterData,
} = require('../controllers/cmsController');

const resumeUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(Object.assign(new Error('Only PDF, DOC, or DOCX resumes are permitted'), { statusCode: 400 }));
  },
});

const publicSubmissionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { success: false, message: 'Too many submissions. Please try again later.' },
});

// Public Website CMS Routes
router.get('/site', getPublicSiteContent);
router.get('/articles', getPublicArticles);
router.get('/articles/:slug', getPublicArticleBySlug);
router.get('/careers', getPublicCareers);
router.post('/careers/upload-resume', publicSubmissionLimiter, resumeUpload.single('resume'), uploadCandidateResume);
router.post('/careers/:id/apply', publicSubmissionLimiter, applyToCareer);
router.get('/partners', getPublicPartners);
router.get('/testimonials', getPublicTestimonials);
router.get('/faqs', getPublicFaqs);

// Protected Admin Website CMS Routes
router.use('/admin', protect, adminOnly, requireDepartment('CMS', 'Operations', 'Catalogue'));

router.get('/admin/overview', getAdminCmsOverview);
router.put('/admin/site', superAdminOnly, updateSiteContent);
router.post('/admin/seed', superAdminOnly, seedCmsStarterData);

router.post('/admin/articles', createArticle);
router.put('/admin/articles/:id', updateArticle);
router.delete('/admin/articles/:id', superAdminOnly, deleteArticle);

router.post('/admin/careers', createCareer);
router.put('/admin/careers/:id', updateCareer);
router.delete('/admin/careers/:id', superAdminOnly, deleteCareer);

router.patch('/admin/applications/:id', updateApplicationStatus);
router.delete('/admin/applications/:id', superAdminOnly, deleteApplication);

router.post('/admin/partners', createPartner);
router.put('/admin/partners/:id', updatePartner);
router.delete('/admin/partners/:id', superAdminOnly, deletePartner);

router.post('/admin/testimonials', createTestimonial);
router.put('/admin/testimonials/:id', updateTestimonial);
router.delete('/admin/testimonials/:id', superAdminOnly, deleteTestimonial);

router.post('/admin/faqs', createFaq);
router.put('/admin/faqs/:id', updateFaq);
router.delete('/admin/faqs/:id', superAdminOnly, deleteFaq);

module.exports = router;