// server/src/utils/seedCms.js
const Article = require('../models/Article');
const Career = require('../models/Career');
const Partner = require('../models/Partner');
const Testimonial = require('../models/Testimonial');
const Faq = require('../models/Faq');
const SiteContent = require('../models/SiteContent');

exports.seedCmsData = async () => {
  const summary = {
    siteContentCreated: false,
    articlesInserted: 0,
    careersInserted: 0,
    partnersInserted: 0,
    testimonialsInserted: 0,
    faqsInserted: 0,
  };

  if ((await SiteContent.countDocuments()) === 0) {
    await SiteContent.create({});
    summary.siteContentCreated = true;
  }

  if ((await Article.countDocuments()) === 0) {
    const articles = await Article.insertMany([
      {
        title: 'Why Nopal Cactus Leather Outperforms Conventional PU in Humid Climates',
        slug: 'why-nopal-cactus-leather-outperforms-pu-in-humid-climates',
        excerpt:
          'How organically cultivated desert cactus fibers resist peeling, cracking, and hydrolysis across monsoon seasons while cutting water usage.',
        content: `### Beyond Plastic "Vegan" Alternatives\n\nFor decades, most animal-free bags relied on virgin PVC or thin polyurethane coatings that peel within 18 months of humid coastal wear.\n\n### The Nopal Cellular Advantage\n\nAt TEROVA, our flagship cactus bio-leather harvests mature paddles every 6 to 8 months without uprooting the plant. The natural cellulose structure offers superior breathability and flex endurance.\n\n### Component-Level Honesty\n\nEvery bag in our catalog discloses its exterior skin, recycled cotton-poly backing, GRS-certified lining, and hardware alloy so you never have to guess what you carry.`,
        category: 'Materials',
        authorName: 'Meera Deshmukh',
        authorRole: 'Head of Material Science',
        tags: ['Nopal Cactus', 'Hydrolysis', 'Anti-Greenwashing'],
        readTimeMinutes: 5,
        featured: true,
        isPublished: true,
      },
      {
        title: 'Inside Our Anti-Greenwashing Standard: Reading a Component Breakdown',
        slug: 'inside-our-anti-greenwashing-standard-component-breakdown',
        excerpt:
          'A transparent look at exterior bio-percentages, backing weaves, water-based adhesives, and why honest labeling matters.',
        content: `### What "Bio-Based" Actually Means\n\nMany brands advertise "cactus" or "apple" leather when the outer coat is less than 20% botanical content. We mandate full 4-layer disclosure across every TEROVA and partner SKU.\n\n### The Four Layers We Audit\n\n1. **Exterior Face**: Exact agricultural feedstock and resin system.\n2. **Backing Fabric**: Organic or recycled cotton canvas for tensile strength.\n3. **Interior Lining**: Post-consumer recycled PET twill or organic cotton.\n4. **Hardware**: Solid cast brass or low-impact brushed zinc alloy.`,
        category: 'Sustainability',
        authorName: 'TEROVA Editorial',
        authorRole: 'Atelier Standards Desk',
        tags: ['Transparency', 'Materials', 'Ethics'],
        readTimeMinutes: 4,
        featured: true,
        isPublished: true,
      },
      {
        title: 'Caring for Apple Skin, Piñatex & Cork Carry Goods',
        slug: 'caring-for-apple-skin-pinatex-and-cork-carry-goods',
        excerpt:
          'Simple seasonal rituals—from dry microfiber brushing to humidity storage—to help botanical hides develop character over decades.',
        content: `### Daily Rituals\n\nWipe surface dust gently with a lightly dampened, undyed cotton cloth. Avoid alcohol wipes, acetone, or harsh leather conditioners formulated for animal tallow.\n\n### Monsoon & Travel Storage\n\nAllow damp surfaces to air-dry naturally away from direct radiators, and store structured totes inside their breathable cotton dust bag.`,
        category: 'Care Guide',
        authorName: 'Rohan Nair',
        authorRole: 'Director of Craft',
        tags: ['Care Guide', 'Apple Skin', 'Piñatex', 'Cork'],
        readTimeMinutes: 3,
        featured: false,
        isPublished: true,
      },
    ]);
    summary.articlesInserted = articles.length;
  }

  if ((await Career.countDocuments()) === 0) {
    const careers = await Career.insertMany([
      {
        title: 'Senior Carry Goods & Pattern Designer',
        slug: 'senior-carry-goods-pattern-designer',
        department: 'Design & Atelier',
        location: 'Mumbai (Lower Parel Studio)',
        employmentType: 'Full-time',
        experienceLevel: '4–7 Years',
        salaryRange: '₹14L – ₹20L CTC',
        summary:
          'Lead structural pattern engineering and edge-paint finishing trials for our upcoming Nopal Cactus and MIRUM travel silhouettes.',
        responsibilities: [
          'Translate 2D architectural sketches into production-ready tech packs and CAD patterns.',
          'Partner with artisan workshops on skiving, piping, and bio-adhesive edge sealing.',
          'Co-create hardware molds and test load-bearing strap anchors.',
        ],
        requirements: [
          '4+ years designing structured bags, wallets, or travel carry goods.',
          'Deep familiarity with non-animal substrates or technical textiles.',
          'Strong portfolio showcasing finished prototypes.',
        ],
        isOpen: true,
      },
      {
        title: 'Material Compliance & Vendor Onboarding Lead',
        slug: 'material-compliance-vendor-onboarding-lead',
        department: 'Sustainability & R&D',
        location: 'Mumbai / Hybrid',
        employmentType: 'Full-time',
        experienceLevel: '2–5 Years',
        salaryRange: '₹10L – ₹15L CTC',
        summary:
          'Audit independent plant-based leather brands applying to the TEROVA marketplace and verify component disclosures.',
        responsibilities: [
          'Review vendor material spec sheets, GST/KYC documentation, and lab certificates.',
          'Standardize component breakdown disclosures across partner listings.',
          'Track supplier sustainability metrics for quarterly transparency reports.',
        ],
        requirements: [
          'Background in textile engineering, sustainable fashion, or supply chain auditing.',
          'Detail-oriented communicator comfortable working directly with artisan founders.',
        ],
        isOpen: true,
      },
    ]);
    summary.careersInserted = careers.length;
  }

  if ((await Partner.countDocuments()) === 0) {
    const partners = await Partner.insertMany([
      {
        name: 'Desserto Botanical Tannery',
        partnerType: 'Material Supplier',
        location: 'Zacatecas, Mexico',
        summary:
          'Supplies rain-fed Nopal Cactus bio-leather crafted from mature pruned paddles with zero irrigation.',
        highlightMetric: 'USDA Bio-Preferred',
        featured: true,
        displayOrder: 1,
      },
      {
        name: 'Ananas Anam (Piñatex)',
        partnerType: 'Material Supplier',
        location: 'London & Philippines',
        summary:
          'Transforms post-harvest pineapple leaf fibers into non-woven architectural textiles generating extra farm income.',
        highlightMetric: 'Cradle-to-Cradle Aligned',
        featured: true,
        displayOrder: 2,
      },
      {
        name: 'Atelier Verde Corporate Gifting',
        partnerType: 'B2B Client',
        location: 'Bengaluru & Mumbai',
        summary:
          'Bespoke debossed cactus-leather laptop sleeves and passport folios for leadership summits and ESG teams.',
        highlightMetric: '2,400+ Custom Units',
        featured: true,
        displayOrder: 3,
      },
      {
        name: 'The Conscious Edit Flagship',
        partnerType: 'Retail Stockist',
        location: 'Kala Ghoda, Mumbai',
        summary:
          'Curated brick-and-mortar concept space showcasing TEROVA flagship totes and travel wallets.',
        highlightMetric: 'Flagship Stockist',
        featured: false,
        displayOrder: 4,
      },
    ]);
    summary.partnersInserted = partners.length;
  }

  if ((await Testimonial.countDocuments()) === 0) {
    const testimonials = await Testimonial.insertMany([
      {
        customerName: 'Ananya Sharma',
        customerLocation: 'Mumbai, IN',
        customerTitle: 'Architect',
        productName: 'Nopal Structured Work Tote',
        rating: 5,
        quote:
          'Eight months of daily Mumbai train commutes and monsoon rain, and the cactus exterior still holds its crisp architectural edge without a single scuff.',
        verifiedPurchase: true,
        featured: true,
        displayOrder: 1,
      },
      {
        customerName: 'Vikramaditya Rao',
        customerLocation: 'Bengaluru, IN',
        customerTitle: 'Venture Partner',
        productName: 'Sky Blue Botanical Card Sleeve',
        rating: 5,
        quote:
          'Finally a brand that prints the exact backing and hardware breakdown instead of vague eco slogans. The finish feels genuinely heirloom-grade.',
        verifiedPurchase: true,
        featured: true,
        displayOrder: 2,
      },
      {
        customerName: 'Nandini Menon',
        customerLocation: 'New Delhi, IN',
        customerTitle: 'Creative Producer',
        productName: 'Piñatex & Cork Weekender',
        rating: 5,
        quote:
          'Lighter than any full-grain leather duffle I have ever owned, fits overhead effortlessly, and sparks conversations at every boarding gate.',
        verifiedPurchase: true,
        featured: true,
        displayOrder: 3,
      },
    ]);
    summary.testimonialsInserted = testimonials.length;
  }

  if ((await Faq.countDocuments()) === 0) {
    const faqs = await Faq.insertMany([
      {
        question: 'Are TEROVA products 100% free of animal leather and virgin PVC?',
        answer:
          'Yes. Every product from TEROVA and our vetted marketplace vendors is completely animal-free and strictly bans virgin PVC. Each product page lists the exact exterior bio-skin, backing weave, lining, and hardware alloy.',
        category: 'Materials & Care',
        displayOrder: 1,
      },
      {
        question: 'How long do plant-based leathers last compared to animal hide?',
        answer:
          'Our Nopal Cactus, Apple Skin, MIRUM, and Piñatex-Cork substrates are abrasion-tested for 5+ years of daily carry without peeling or cracking, provided you wipe them with a dry or lightly damp cotton cloth.',
        category: 'Materials & Care',
        displayOrder: 2,
      },
      {
        question: 'How fast is shipping across India and is Cash on Delivery available?',
        answer:
          'Orders dispatch within 24–48 business hours with complimentary shipping above ₹999. Both Razorpay (UPI, GPay, PhonePe, Cards, Netbanking) and Cash on Delivery are supported.',
        category: 'Orders & Shipping',
        displayOrder: 1,
      },
      {
        question: 'What is your return and exchange window?',
        answer:
          'Unused carries with original tags and dust bags can be returned or exchanged within 14 days directly from your Orders portal via 1-click RMA.',
        category: 'Returns & Warranty',
        displayOrder: 1,
      },
      {
        question: 'How can an independent vegan leather brand sell on TEROVA?',
        answer:
          'Visit the Vendor Portal (/vendor) to complete our 3-step onboarding wizard covering business profile, transparent material disclosures, and PAN/GST KYC verification.',
        category: 'Vendor Marketplace',
        displayOrder: 1,
      },
    ]);
    summary.faqsInserted = faqs.length;
  }

  return summary;
};