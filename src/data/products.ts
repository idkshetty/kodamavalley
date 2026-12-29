export type ProductCategory = 'whole' | 'parcels' | 'seeds';

export interface ProductVariant {
  label: string;
  weightGrams: number;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  gradeLabel: string;
  purityTag: string;
  cardTint: string;
  volatileOil: string;
  elevation: string;
  harvestWindow: string;
  tastingNotes: string;
  description: string;
  image: string;
  imagePosition?: string;
  variants: ProductVariant[];
  sensory: {
    eucalyptus: number;
    citrus: number;
    warmSpice: number;
    sweetness: number;
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export const PRODUCTS: Product[] = [
  {
    id: 'farm-bold-pods',
    name: 'Bold Green Elaichi',
    category: 'whole',
    gradeLabel: 'Hand-Sorted Bold',
    purityTag: '100% Unbleached · Estate Grown',
    cardTint: '#E9EFD9',
    volatileOil: '7.1%',
    elevation: '1,240m ASL',
    harvestWindow: 'November 2026',
    tastingNotes: 'Bright eucalyptus, green bergamot peel, sweet honeyed resin.',
    description:
      'Hand-sorted directly on the farm into a clean scalloped harvest bowl. Plump, intact green husks retaining 18 to 22 glistening dark seeds per pod, folded in breathable paper and tied with jute.',
    image: '/images/kodama-cardamom-bowl.jpg',
    imagePosition: 'center center',
    variants: [
      { label: '100g Paper Parcel', weightGrams: 100, price: 380 },
      { label: '250g Farm Parcel', weightGrams: 250, price: 890 },
      { label: '500g Harvest Bundle', weightGrams: 500, price: 1690 },
    ],
    sensory: {
      eucalyptus: 88,
      citrus: 92,
      warmSpice: 76,
      sweetness: 90,
    },
  },
  {
    id: 'hand-wrapped-parcel',
    name: 'Hand-Wrapped Farm Parcel',
    category: 'parcels',
    gradeLabel: 'Jute & Paper Sealed',
    purityTag: 'Hand-Wrapped on the Farm',
    cardTint: '#F2ECDC',
    volatileOil: '7.0%',
    elevation: '1,180m ASL',
    harvestWindow: 'November 2026',
    tastingNotes: 'Fresh forest canopy aroma, crisp citrus lift, warm spice.',
    description:
      'Our signature harvest wrap: whole unbleached Kodama Valley green cardamom folded into crisp white paper, tied with raw jute twine, and hand-stamped with our green Kodama Valley seal.',
    image: '/images/kodama-packaging.jpg',
    imagePosition: 'center center',
    variants: [
      { label: '100g Stamped Parcel', weightGrams: 100, price: 420 },
      { label: '250g Farm Parcel', weightGrams: 250, price: 960 },
      { label: 'Gift Pair (2 × 100g)', weightGrams: 200, price: 790 },
    ],
    sensory: {
      eucalyptus: 89,
      citrus: 88,
      warmSpice: 82,
      sweetness: 88,
    },
  },
  {
    id: 'everyday-kitchen-pods',
    name: 'Estate Daily Elaichi',
    category: 'whole',
    gradeLabel: 'Unbleached Kitchen Sort',
    purityTag: 'Zero Dye · Slow Kiln Cured',
    cardTint: '#EAE6DA',
    volatileOil: '6.5%',
    elevation: '1,160m ASL',
    harvestWindow: 'December 2026',
    tastingNotes: 'Crisp pine needle, lemon verbena, clean spiced finish.',
    description:
      'Everyday green cardamom straight from our mid-canopy terraces. Thin, aromatic husks that split effortlessly for daily masala chai, filter coffee, and sweet or savoury dishes.',
    image: '/images/kodama-cardamom-real.jpg',
    imagePosition: 'center center',
    variants: [
      { label: '100g Paper Parcel', weightGrams: 100, price: 320 },
      { label: '250g Farm Parcel', weightGrams: 250, price: 740 },
      { label: '500g Kitchen Pack', weightGrams: 500, price: 1420 },
    ],
    sensory: {
      eucalyptus: 91,
      citrus: 82,
      warmSpice: 80,
      sweetness: 78,
    },
  },
  {
    id: 'black-inner-seeds',
    name: 'Hulled Black Elaichi Seeds',
    category: 'seeds',
    gradeLabel: 'Pure Inner Seed',
    purityTag: '100% Inner Seed · Zero Chaff',
    cardTint: '#EFE8DB',
    volatileOil: '7.4%',
    elevation: '1,210m ASL',
    harvestWindow: 'November 2026',
    tastingNotes: 'Concentrated menthol, wildflower honey, warm clove depth.',
    description:
      'Shelled cold from mature farm pods right before packing. Pure dark aromatic seeds with zero papery husk, ready for coarse mortar pounding in sweets, breads, and custards.',
    image: '/images/cardamom-seeds-macro.jpg',
    imagePosition: 'center center',
    variants: [
      { label: '60g Kraft Pack', weightGrams: 60, price: 490 },
      { label: '150g Farm Refill', weightGrams: 150, price: 1140 },
    ],
    sensory: {
      eucalyptus: 84,
      citrus: 79,
      warmSpice: 94,
      sweetness: 86,
    },
  },
  {
    id: 'monsoon-gift-bundle',
    name: 'Kodama Valley Gift Trio',
    category: 'parcels',
    gradeLabel: 'Hand-Stamped Trio',
    purityTag: 'Three Hand-Tied Parcels',
    cardTint: '#E5ECD8',
    volatileOil: '7.0% avg',
    elevation: '1,160m — 1,240m',
    harvestWindow: '2026 Season',
    tastingNotes: 'Three jute-tied Kodama Valley paper parcels wrapped for gifting.',
    description:
      'Three individual hand-folded paper parcels tied in natural jute twine and stamped at the farm—ideal for sharing fresh Western Ghats elaichi with family and kitchens.',
    image: '/images/kodama-parcel-closeup.jpg',
    imagePosition: 'center center',
    variants: [{ label: '3 × 100g Hand-Tied Set', weightGrams: 300, price: 1150 }],
    sensory: {
      eucalyptus: 88,
      citrus: 87,
      warmSpice: 84,
      sweetness: 89,
    },
  },
];
