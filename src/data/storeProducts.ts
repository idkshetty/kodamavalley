import { assetUrl } from '../utils/assetUrl';

export type EditionId = 'bold' | 'parcel' | 'seeds';

export interface EditionWeight {
  label: string;
  grams: number;
  price: number;
}

export interface StoreEdition {
  id: string;
  name: string;
  subtitle: string;
  chipColor: string;
  category: 'whole' | 'parcels' | 'seeds' | 'gifts';
  volatileOil: string;
  origin: string;
  tastingNote: string;
  description: string;
  image: string;
  weights: EditionWeight[];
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

export const STORE_PRODUCTS: StoreEdition[] = [
  {
    id: 'parcel',
    name: 'Farm Parcel',
    subtitle: 'Hand-wrapped paper & jute seal',
    chipColor: '#7a3e1c',
    category: 'parcels',
    volatileOil: '7.0%',
    origin: 'Kodagu · 1,180m',
    tastingNote: 'Fresh canopy aroma, crisp citrus peel, lingering warmth.',
    description:
      'Our signature Kodama Valley harvest parcel: plump unbleached green cardamom folded into breathable white paper, tied with raw jute twine, and hand-stamped on the farm with our green seal.',
    image: assetUrl('images/kodama-packaging.jpg'),
    weights: [
      { label: '100g Parcel', grams: 100, price: 420 },
      { label: '250g Parcel', grams: 250, price: 960 },
      { label: '500g Parcel', grams: 500, price: 1820 },
    ],
    sensory: { eucalyptus: 89, citrus: 88, warmSpice: 82, sweetness: 88 },
  },
  {
    id: 'bold',
    name: 'Bold Pods',
    subtitle: 'Hand-sorted 8mm+ green elaichi',
    chipColor: '#b5c77a',
    category: 'whole',
    volatileOil: '7.1%',
    origin: 'Upper Ridge · 1,240m',
    tastingNote: 'Bright eucalyptus lift, sweet green citrus, honeyed resin.',
    description:
      'Individually sorted directly from our slow-cured harvest bowls. Intact 8mm+ emerald husks holding 18 to 22 dark, oil-rich black seeds inside every pod.',
    image: assetUrl('images/kodama-cardamom-bowl.jpg'),
    weights: [
      { label: '100g Pack', grams: 100, price: 380 },
      { label: '250g Pack', grams: 250, price: 890 },
      { label: '500g Pack', grams: 500, price: 1690 },
    ],
    sensory: { eucalyptus: 88, citrus: 92, warmSpice: 76, sweetness: 90 },
  },
  {
    id: 'seeds',
    name: 'Black Seeds',
    subtitle: 'Pure hulled inner seeds',
    chipColor: '#1e1d1b',
    category: 'seeds',
    volatileOil: '7.4%',
    origin: 'Shade Block · 1,210m',
    tastingNote: 'Concentrated menthol, wildflower honey, clove warmth.',
    description:
      'Hulled cold from mature farm pods with zero papery chaff. Pure dark aromatic seeds ready for coarse mortar pounding in sweets, filter coffee, and baking.',
    image: assetUrl('images/cardamom-seeds-macro.jpg'),
    weights: [
      { label: '60g Pack', grams: 60, price: 490 },
      { label: '150g Pack', grams: 150, price: 1140 },
      { label: '300g Pack', grams: 300, price: 2180 },
    ],
    sensory: { eucalyptus: 84, citrus: 79, warmSpice: 94, sweetness: 86 },
  },
  {
    id: 'daily-sort',
    name: 'Daily Kitchen Sort',
    subtitle: 'Unbleached 7–8mm green pods',
    chipColor: '#b4b8a9',
    category: 'whole',
    volatileOil: '6.5%',
    origin: 'Stream Terrace · 1,160m',
    tastingNote: 'Crisp pine needle, lemon verbena, clean spiced finish.',
    description:
      'Everyday single-estate green cardamom ideal for morning masala chai, simmering broths, and spiced rice. Thin, fragrant husks crack cleanly between stone and pestle.',
    image: assetUrl('images/kodama-cardamom-real.jpg'),
    weights: [
      { label: '100g Pack', grams: 100, price: 320 },
      { label: '250g Pack', grams: 250, price: 740 },
      { label: '500g Pack', grams: 500, price: 1420 },
    ],
    sensory: { eucalyptus: 91, citrus: 82, warmSpice: 80, sweetness: 78 },
  },
  {
    id: 'stamped-trio',
    name: 'Farm Gift Trio',
    subtitle: 'Three hand-tied Kodama parcels',
    chipColor: '#dcd6ca',
    category: 'gifts',
    volatileOil: '7.0% avg',
    origin: 'Kodagu · Mixed Terraces',
    tastingNote: 'Three sealed paper parcels wrapped together in raw jute.',
    description:
      'Three separate 100g paper parcels hand-folded, tied in raw jute twine, and stamped with the Kodama Valley green handprint seal for sharing or gifting.',
    image: assetUrl('images/kodama-parcel-closeup.jpg'),
    weights: [
      { label: '3 × 100g Set', grams: 300, price: 1150 },
      { label: '3 × 250g Set', grams: 750, price: 2590 },
    ],
    sensory: { eucalyptus: 88, citrus: 87, warmSpice: 84, sweetness: 89 },
  },
  {
    id: 'reserve-crop',
    name: 'Canopy First Pick',
    subtitle: 'Early dry-season high-oil reserve',
    chipColor: '#4c5938',
    category: 'gifts',
    volatileOil: '7.3%',
    origin: 'North Ridge · 1,280m',
    tastingNote: 'Deep camphor, toasted cedar, lingering candied citrus.',
    description:
      'Harvested in the opening dry week of the season when essential oil peaks beneath deep evergreen canopy. Packed immediately in sealed paper wraps.',
    image: assetUrl('images/hero-cardamom.jpg'),
    weights: [
      { label: '100g Reserve', grams: 100, price: 540 },
      { label: '250g Reserve', grams: 250, price: 1240 },
    ],
    sensory: { eucalyptus: 90, citrus: 85, warmSpice: 91, sweetness: 92 },
  },
];

export const FEATURED_EDITIONS = STORE_PRODUCTS.slice(0, 3);

export const ORDER_SPECS: [string, string][] = [
  ['Origin', 'Kodama Valley, Kodagu Hills · 1,180m ASL'],
  ['Harvest', 'Hand-picked Oct–Jan from shade-grown runners'],
  ['Curing', '48°C smoke-free indirect air kiln, 36 hours'],
  ['Packaging', 'Breathable paper parcel, jute twine, hand-stamped seal'],
  ['Essential Oil', '6.5% – 7.4% natural 1,8-cineole & terpinyl esters'],
  ['Storage', 'Keep cool and sealed away from light; crack fresh'],
];
