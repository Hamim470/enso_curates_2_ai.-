export interface PreviewProduct {
  id: string;
  slug: string;
  name: string;
  nameBn: string;
  shortDescription: string;
  priceBdt: number;
  compareAtPriceBdt?: number;
  categoryName: string;
  collections: string[];
  image: string;
  alt: string;
  publishedAt: string;
  isAvailable: boolean;
  isCuratedBestSeller: boolean;
  offerLabel?: string;
}

export interface PreviewCollection {
  slug: string;
  route: string;
  title: string;
  titleBn: string;
  description: string;
  group: 'primary' | 'products';
}

export const PREVIEW_COLLECTIONS: PreviewCollection[] = [
  {
    slug: 'offers',
    route: '/offers',
    title: 'Offers/Discount',
    titleBn: 'অফার/ছাড়',
    description: 'Approved offers and discounted essentials across Enso Curates collections.',
    group: 'primary',
  },
  {
    slug: 'trending',
    route: '/trending',
    title: 'Trending',
    titleBn: 'ট্রেন্ডিং',
    description: 'Popular curated essentials across infant, baby, and children’s care.',
    group: 'primary',
  },
  {
    slug: 'infant',
    route: '/infant',
    title: 'Infant',
    titleBn: 'নবজাতক',
    description: 'Carefully reviewed essentials designed for newborns and early months.',
    group: 'primary',
  },
  {
    slug: 'baby',
    route: '/baby',
    title: 'Baby',
    titleBn: 'শিশু',
    description: 'Everyday clothing, comfort, and care essentials for babies.',
    group: 'primary',
  },
  {
    slug: 'boys',
    route: '/boys',
    title: 'Boys',
    titleBn: 'ছেলে শিশু',
    description: 'Clothing, essentials, and practical picks for boys.',
    group: 'primary',
  },
  {
    slug: 'girls',
    route: '/girls',
    title: 'Girls',
    titleBn: 'মেয়ে শিশু',
    description: 'Clothing, essentials, and practical picks for girls.',
    group: 'primary',
  },
  {
    slug: 'special-child',
    route: '/special-child',
    title: 'Special Child',
    titleBn: 'বিশেষ চাহিদা',
    description: 'Thoughtfully selected supportive essentials for children with special needs.',
    group: 'primary',
  },
  {
    slug: 'bags-and-accessories',
    route: '/products/bags-and-accessories',
    title: 'Bags & Accessories',
    titleBn: 'ব্যাগ ও এক্সেসরিজ',
    description: 'Everyday family bags, organizers, and practical carry accessories.',
    group: 'products',
  },
  {
    slug: 'lifestyle',
    route: '/products/lifestyle',
    title: 'Lifestyle',
    titleBn: 'লাইফস্টাইল',
    description: 'Calm everyday home and outing essentials for growing families.',
    group: 'products',
  },
];

// Clearly labeled preview fixtures for the interactive Slice 2 visual preview only.
// Production Next.js client/ pages read strictly from the Express /api catalog endpoints.
export const PREVIEW_PRODUCTS: PreviewProduct[] = [
  {
    id: 'demo_1',
    slug: 'organic-muslin-swaddle-set',
    name: 'Organic Muslin Swaddle Set',
    nameBn: 'অর্গানিক মসলিন সোয়াডল সেট',
    shortDescription: 'Breathable two-piece cotton muslin wrap set in sage and natural ivory.',
    priceBdt: 1450,
    compareAtPriceBdt: 1650,
    categoryName: 'Swaddles & Bedding',
    collections: ['infant', 'trending', 'offers', 'lifestyle'],
    image: '/src/assets/images/infant_cotton_swaddle_1797659423311.jpg',
    alt: 'Folded organic muslin cotton swaddle blankets in soft sage green and off-white',
    publishedAt: '2026-12-16T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
    offerLabel: 'Offer',
  },
  {
    id: 'demo_2',
    slug: 'beechwood-rattle-knit-bunny',
    name: 'Beechwood Rattle & Knit Bunny',
    nameBn: 'বিচউড র‍্যাটল ও নিট বানি',
    shortDescription: 'Unfinished natural wood ring rattle paired with a soft knitted cotton comforter.',
    priceBdt: 1180,
    categoryName: 'Play & Comfort',
    collections: ['infant', 'baby', 'trending', 'lifestyle'],
    image: '/src/assets/images/baby_wooden_rattle_1797659424518.jpg',
    alt: 'Smooth natural beechwood rattle rings and knitted cotton bunny on pale linen',
    publishedAt: '2026-12-15T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
  },
  {
    id: 'demo_3',
    slug: 'organic-canvas-daypack',
    name: 'Organic Canvas Daypack',
    nameBn: 'অর্গানিক ক্যানভাস ডে-প্যাক',
    shortDescription: 'Lightweight everyday carry daypack in muted spruce with soft cotton straps.',
    priceBdt: 1850,
    compareAtPriceBdt: 2100,
    categoryName: 'Bags & Carry',
    collections: ['bags-and-accessories', 'boys', 'girls', 'trending', 'offers'],
    image: '/src/assets/images/kids_canvas_backpack_1797659420915.jpg',
    alt: 'Minimalist children’s canvas daypack in deep muted spruce with cotton straps',
    publishedAt: '2026-12-14T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
    offerLabel: 'Offer',
  },
  {
    id: 'demo_4',
    slug: 'cotton-knit-cardigan-set',
    name: 'Cotton Knit Cardigan & Trouser Set',
    nameBn: 'কটন নিট কার্ডিগান ও ট্রাউজার সেট',
    shortDescription: 'Soft two-piece knit layer in muted slate blue and stone gray.',
    priceBdt: 2250,
    categoryName: 'Childrenswear',
    collections: ['boys', 'baby', 'trending'],
    image: '/src/assets/images/boys_knit_cardigan_1797659424414.jpg',
    alt: 'Organic cotton knit cardigan in muted slate blue with stone gray trousers',
    publishedAt: '2026-12-12T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
  },
  {
    id: 'demo_5',
    slug: 'linen-cotton-pinafore-dress',
    name: 'Linen-Cotton Pinafore Dress',
    nameBn: 'লিনেন-কটন পিনাফোর ড্রেস',
    shortDescription: 'Breathable soft dusty-mist and ivory pinafore for warm days.',
    priceBdt: 1950,
    compareAtPriceBdt: 2200,
    categoryName: 'Childrenswear',
    collections: ['girls', 'baby', 'offers', 'lifestyle'],
    image: '/src/assets/images/girls_linen_dress_1797659423356.jpg',
    alt: 'Breathable linen-cotton children’s pinafore dress in soft dusty mist and ivory',
    publishedAt: '2026-12-11T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
    offerLabel: 'Offer',
  },
  {
    id: 'demo_6',
    slug: 'tactile-sensory-play-kit',
    name: 'Tactile Sensory Squares & Arch Set',
    nameBn: 'ট্যাকটাইল সেন্সরি প্লে কিট',
    shortDescription: 'Calm textured fabric squares paired with smooth silicone stacking arches.',
    priceBdt: 2480,
    categoryName: 'Sensory & Learning',
    collections: ['special-child', 'baby', 'lifestyle', 'trending'],
    image: '/src/assets/images/special_sensory_kit_1797659425224.jpg',
    alt: 'Textured sensory fabric squares and muted silicone stacking arches on stone surface',
    publishedAt: '2026-12-10T00:00:00.000Z',
    isAvailable: true,
    isCuratedBestSeller: true,
  },
];

export function formatBdt(amount: number): string {
  return `৳${amount.toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
}
