// mobile/src/utils/images.ts
const LOCAL_IMAGES: Record<string, any> = {
  '/images/backpack.png': require('../../assets/images/backpack.png'),
  '/images/duffle.png': require('../../assets/images/duffle.png'),
  '/images/suitcase.png': require('../../assets/images/suitcase.png'),
  '/images/briefcase.png': require('../../assets/images/briefcase.png'),
  '/images/wallet.png': require('../../assets/images/wallet.png'),
};

export function getProductImage(url?: string) {
  if (!url) return LOCAL_IMAGES['/images/backpack.png'];
  if (LOCAL_IMAGES[url]) return LOCAL_IMAGES[url];
  if (url.startsWith('http')) return { uri: url };
  return LOCAL_IMAGES['/images/backpack.png'];
}

export const FALLBACK_PRODUCTS = [
  {
    _id: 'prod-1',
    slug: 'obsidian-flap-backpack',
    name: 'Obsidian Flap Backpack',
    category: 'backpacks',
    categoryLabel: 'Backpacks',
    material: 'Apple Skin Bio-Leather Composite',
    description: 'Upcycled apple-pomace bio-leather exterior with antique brass clasps and 16" laptop sleeve.',
    dimensions: '43 cm × 30 cm × 15 cm (22L)',
    price: 5499,
    rating: 4.9,
    reviewCount: 342,
    vendorName: 'Verdant Hide House',
    specs: ['Fits 16" Laptop', 'Water-Resistant Exterior', '22L Capacity'],
    variants: [
      {
        _id: 'v1',
        colorName: 'Obsidian Black & Brass',
        variantTitle: 'Obsidian Flap Backpack',
        variantNote: 'Deep matte obsidian finish paired with brushed antique brass clasps.',
        colorHex: '#1A1B1E',
        imageUrl: '/images/backpack.png',
        stock: 20,
        theme: { bg: '#16171A', text: '#F5F2EB', mutedText: '#A8A59E', accent: '#D4AF37', buttonBg: '#F5F2EB', buttonText: '#16171A', isDark: true },
      },
      {
        _id: 'v2',
        colorName: 'Sage Moss',
        variantTitle: 'Sage Moss Flap Backpack',
        variantNote: 'Botanical olive-sage tint inspired by highland pine canopies.',
        colorHex: '#556347',
        imageUrl: '/images/backpack.png',
        stock: 14,
        theme: { bg: '#E2E8DA', text: '#1F2918', mutedText: '#4F5E45', accent: '#3F5230', buttonBg: '#1F2918', buttonText: '#E2E8DA', isDark: false },
      },
    ],
  },
  {
    _id: 'prod-2',
    slug: 'cognac-weekender-duffle',
    name: 'Cognac Weekender Duffle',
    category: 'travel-bags',
    categoryLabel: 'Travel Bags',
    material: 'Organic Cactus Bio-Leather',
    description: 'Nopal cactus bio-leather exterior with reinforced rolled handles and cabin-compliant 42L size.',
    dimensions: '52 cm × 28 cm × 26 cm (42L)',
    price: 7999,
    rating: 4.9,
    reviewCount: 218,
    vendorName: 'Verdant Hide House',
    specs: ['42L Cabin Size', 'Organic Cotton Lining', 'Detachable Strap'],
    variants: [
      {
        _id: 'v3',
        colorName: 'Saddle Cognac',
        variantTitle: 'Cognac Weekender Duffle',
        variantNote: 'Sun-baked desert cognac grain with solid brass rivets.',
        colorHex: '#8C4A27',
        imageUrl: '/images/duffle.png',
        stock: 15,
        theme: { bg: '#EFE1D3', text: '#2B1810', mutedText: '#6E4F40', accent: '#8C4A27', buttonBg: '#2B1810', buttonText: '#EFE1D3', isDark: false },
      },
    ],
  },
  {
    _id: 'prod-5',
    slug: 'duo-tone-bifold-wallet',
    name: 'Duo-Tone Bifold Wallet',
    category: 'wallets',
    categoryLabel: 'Wallets',
    material: 'Corn & Apple Bio-Leather',
    description: 'Slim everyday bifold with RFID-shielded lining, 6 card slots, and brass coin zipper.',
    dimensions: '11.5 cm × 9 cm × 1.2 cm',
    price: 2199,
    rating: 5.0,
    reviewCount: 410,
    vendorName: 'Verdant Hide House',
    specs: ['RFID Protected', '6 Card Slots', 'Ultra-Slim 1.2cm'],
    variants: [
      {
        _id: 'v4',
        colorName: 'Midnight & Warm Tan',
        variantTitle: 'Duo-Tone Wallet — Navy & Tan',
        variantNote: 'Contrast stitching uniting deep marine and caramel corn-leather.',
        colorHex: '#1D2D44',
        imageUrl: '/images/wallet.png',
        stock: 30,
        theme: { bg: '#162133', text: '#F4EFE6', mutedText: '#9DB0C9', accent: '#D6A066', buttonBg: '#D6A066', buttonText: '#162133', isDark: true },
      },
    ],
  },
];