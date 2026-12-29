export interface CardamomGrade {
  id: string;
  code: string;
  label: string;
  sieveMm: string;
  podLengthMm: string;
  caliperWidthPx: number;
  caliperHeightPx: number;
  seedsPerPod: string;
  volatileOil: string;
  huskHue: string;
  aromaProfile: string;
  idealUse: string;
  shelfLife: string;
  notes: string;
}

export interface HarvestStage {
  number: string;
  title: string;
  metric: string;
  body: string;
}

export interface CulinaryPreparation {
  id: string;
  title: string;
  originNote: string;
  ratio: string;
  grindMethod: string;
  tempNote: string;
  steps: string[];
}

export interface LotRecord {
  lotCode: string;
  releaseName: string;
  parcel: string;
  elevation: string;
  harvestDate: string;
  kilnWindow: string;
  kilnTemp: string;
  moisture: string;
  cineole: string;
  terpinylAcetate: string;
  grade: string;
  summary: string;
}

export const CARDAMOM_GRADES: CardamomGrade[] = [
  {
    id: 'ageb',
    code: 'AGEB',
    label: '8mm+ Extra Bold',
    sieveMm: '8.0 mm — 8.8 mm',
    podLengthMm: '16 — 19 mm',
    caliperWidthPx: 88,
    caliperHeightPx: 144,
    seedsPerPod: '18 — 22 bold black seeds',
    volatileOil: '7.1% — 7.4% v/w',
    huskHue: 'Deep Emerald / Unbleached',
    aromaProfile: 'Sweet eucalyptus, green citrus peel, camphor lift',
    idealUse: 'Whole-pod infusions, ceremonial chai, pastry doughs, gifting',
    shelfLife: '24 months in sealed tin',
    notes:
      'Representing less than 8% of the Kodama Valley harvest. Only capsules retained on an 8mm brass sieve with intact closed seams qualify.',
  },
  {
    id: 'agb',
    code: 'AGB',
    label: '7–8mm Bold',
    sieveMm: '7.0 mm — 7.9 mm',
    podLengthMm: '13 — 16 mm',
    caliperWidthPx: 76,
    caliperHeightPx: 126,
    seedsPerPod: '15 — 18 dense dark seeds',
    volatileOil: '6.4% — 6.8% v/w',
    huskHue: 'Vibrant Leaf Green',
    aromaProfile: 'Crisp pine needle, warm honeyed resin, balanced floral',
    idealUse: 'Daily masala chai, Arabic qahwa coffee, rice tempering, syrups',
    shelfLife: '22 months in sealed tin',
    notes:
      'Our benchmark estate kitchen grade. Thin husks crack effortlessly in a basalt mortar while holding generous volatile oil.',
  },
  {
    id: 'ags',
    code: 'AGS',
    label: '6–7mm Superior',
    sieveMm: '6.0 mm — 6.9 mm',
    podLengthMm: '11 — 13 mm',
    caliperWidthPx: 66,
    caliperHeightPx: 108,
    seedsPerPod: '12 — 15 aromatic seeds',
    volatileOil: '5.8% — 6.2% v/w',
    huskHue: 'Olive-Jade Matte',
    aromaProfile: 'Peppery herbal warmth, dry citrus zest, clean finish',
    idealUse: 'Dry roasting, spice blends, long-simmered braises, pickling',
    shelfLife: '20 months in sealed tin',
    notes:
      'Slightly firmer capsules harvested from mid-canopy terraces, prized by bakers and roasters for consistent bulk grinding.',
  },
  {
    id: 'seed',
    code: 'DECORTICATED',
    label: 'Inner Black Seed',
    sieveMm: '3.2 mm — 4.0 mm seed',
    podLengthMm: 'Hull Removed',
    caliperWidthPx: 44,
    caliperHeightPx: 62,
    seedsPerPod: '100% pure inner seed',
    volatileOil: '7.3% — 7.6% v/w',
    huskHue: 'Charcoal-Brown Granule',
    aromaProfile: 'Concentrated mentholated citrus, sweet clove-like depth',
    idealUse: 'Nordic buns, ice cream custards, chocolate tempering, espresso',
    shelfLife: '14 months in airtight glass',
    notes:
      'Hulled by hand immediately prior to packing so the papery husk never dilutes doughs or fine patisserie creams.',
  },
];

export const HARVEST_STAGES: HarvestStage[] = [
  {
    number: '01',
    title: 'Shade-Grown Under Native Canopy',
    metric: '1,180m Elevation · 68% Filtered Shade',
    body: 'Elettaria cardamomum thrives only beneath unbroken evergreen canopy. In Kodama Valley, wild jackfruit, rosewood, and silver oak buffer the monsoon sun, slowing capsule maturation so essential oils concentrate over nine months.',
  },
  {
    number: '02',
    title: 'Selective Hand Picking',
    metric: '12 Hours · Pick to Kiln',
    body: 'Harvesters walk each terraced contour five times between October and January, plucking only pods whose blossom tips show the first blush of amber maturity while keeping the husk bright emerald.',
  },
  {
    number: '03',
    title: '36-Hour Slow Pipe-Cured Kiln',
    metric: '48°C Controlled Airflow · Zero Smoke',
    body: 'Sun-drying bleaches chlorophyll and fractures the pod seam. Instead, pods rest on woven mesh racks above closed wood-fired flue pipes for thirty-six hours, dropping moisture from 80% to 9.5% while locking in colour and cineole.',
  },
  {
    number: '04',
    title: 'Brass Sieving & Nitrogen Sealing',
    metric: 'Hand Graded · Lot Numbered',
    body: 'Cured capsules are winnowed in cane baskets, sorted across calibrated 8mm, 7mm, and 6mm brass sieves, and sealed immediately into double-lidded apothecary tins so oxygen never dulls the first crack of the mortar.',
  },
];

export const CULINARY_PREPARATIONS: CulinaryPreparation[] = [
  {
    id: 'chai',
    title: 'Crushed Pod Estate Masala Chai',
    originNote: 'Western Ghats Plantation Method',
    ratio: '4 whole 8mm+ pods per 350 ml milk & water',
    grindMethod: 'Lightly bruised in mortar — husk & seeds steeped together',
    tempNote: '96°C gentle simmer, never a rolling boil after tea leaves enter',
    steps: [
      'Crack 4 green pods in a stone mortar just until the husks split open and release their black seeds.',
      'Simmer cracked pods with 150 ml water and 2 thin coins of fresh ginger for 4 minutes so the volatile oils emulsify.',
      'Add 2 teaspoons of strong Assam CTC, boil 60 seconds, then pour in 200 ml whole milk and bring just to a rise.',
      'Strain immediately into warmed stoneware; the husk adds an unmistakable grassy lift.',
    ],
  },
  {
    id: 'qahwa',
    title: 'Spiced Cardamom Qahwa & Filter Coffee',
    originNote: 'Levantine & Malabar Extraction',
    ratio: '3 pods (7–8mm) per 250 ml lightly roasted coffee',
    grindMethod: 'Coarsely cracked seeds + empty husk steeped in carafe',
    tempNote: '92°C pour-over or slow dallah steep for 5 minutes',
    steps: [
      'Separate the black seeds from 3 pods and crush them coarsely alongside the coffee dose.',
      'Drop the torn empty green husks directly into the serving vessel or French press.',
      'Brew lightly roasted washed Arabica at 92°C; cardamom cools the perceived bitterness and highlights stone-fruit acidity.',
      'Allow grounds to settle for 2 minutes before pouring clear into small demitasse cups.',
    ],
  },
  {
    id: 'buns',
    title: 'Nordic Stone-Mortared Kardemummabullar',
    originNote: 'Bakery & Patisserie Standard',
    ratio: '12 g freshly pounded black seeds per 500 g flour',
    grindMethod: 'Coarse sand-grain mortar grind — avoid fine dust',
    tempNote: 'Fold half into warm 37°C milk, half into cold salted butter filling',
    steps: [
      'Measure 12 g of decorticated black cardamom seeds; never substitute pre-ground powder for laminated dough.',
      'Pound in small batches in a rough granite mortar until cracked into 1 mm aromatic flecks rather than flour.',
      'Infuse half of the coarse seeds into lukewarm milk for 15 minutes before mixing the brioche dough.',
      'Cream the remaining seeds into softened butter and demerara sugar for the twisted filling.',
    ],
  },
  {
    id: 'rice',
    title: 'Tempered Whole-Pod Malabar Ghee Rice',
    originNote: 'Savoury Whole-Spice Blooming',
    ratio: '6 intact 7–8mm pods per 300 g aged basmati',
    grindMethod: 'Pinched slightly at the tip — kept whole to inflate in fat',
    tempNote: '135°C clarified butter bloom for 35 seconds until plump',
    steps: [
      'Pinch the stem end of 6 whole green pods with your thumbnail so steam can enter without spilling seeds.',
      'Warm 2 tablespoons of cultured ghee over low-medium heat and add pods with two bay leaves.',
      'Watch the pods swell like tiny emerald balloons over 35 seconds; remove from heat if they begin to brown.',
      'Fold in drained soaked basmati rice and salted stock so every grain carries a clean herbal sweetness.',
    ],
  },
];

export const LOT_RECORDS: Record<string, LotRecord> = {
  'KV-26-04': {
    lotCode: 'KV-26-04',
    releaseName: 'Reserve 8mm+ Bold Green Pods',
    parcel: 'Upper Ridge Block B · North Aspect',
    elevation: '1,240 meters ASL',
    harvestDate: 'November 14, 2026',
    kilnWindow: '38 hours · Wood-flue indirect air',
    kilnTemp: '47°C peak',
    moisture: '9.4% post-cure',
    cineole: '34.2% (1,8-Cineole)',
    terpinylAcetate: '41.8% (α-Terpinyl Acetate)',
    grade: 'AGEB · 8.2mm average sieve',
    summary:
      'Early dry-weather first pick from forty-year-old Malabar cultivar clumps under heavy silver-oak shade. Exceptionally high sweet ester ratio.',
  },
  'KV-26-07': {
    lotCode: 'KV-26-07',
    releaseName: 'Estate 7–8mm Daily Green Pods',
    parcel: 'Stream Terrace Block D',
    elevation: '1,160 meters ASL',
    harvestDate: 'December 02, 2026',
    kilnWindow: '36 hours · Wood-flue indirect air',
    kilnTemp: '48°C peak',
    moisture: '9.6% post-cure',
    cineole: '36.5% (1,8-Cineole)',
    terpinylAcetate: '39.4% (α-Terpinyl Acetate)',
    grade: 'AGB · 7.5mm average sieve',
    summary:
      'Bright, crisp mid-season harvest from lower misty gullies. Balanced cineole punch ideal for milk tea and daily mortar crushing.',
  },
  'KV-26-09': {
    lotCode: 'KV-26-09',
    releaseName: 'Hand-Hulled Black Cardamom Seeds',
    parcel: 'Upper Ridge Block A',
    elevation: '1,210 meters ASL',
    harvestDate: 'November 22, 2026',
    kilnWindow: '36 hours · Hulled cold post-rest',
    kilnTemp: '47°C peak',
    moisture: '8.9% seed core',
    cineole: '33.8% (1,8-Cineole)',
    terpinylAcetate: '42.6% (α-Terpinyl Acetate)',
    grade: 'Decorticated Pure Seed · 7.4% oil',
    summary:
      'Sieved from mature AGEB pods and decorticated by hand in climate-controlled packing rooms within 24 hours of sealing.',
  },
  'KV-26-11': {
    lotCode: 'KV-26-11',
    releaseName: 'Stone-Milled Green Cardamom',
    parcel: 'Stream Terrace Block C',
    elevation: '1,120 meters ASL',
    harvestDate: 'December 09, 2026',
    kilnWindow: '34 hours · Milled in 4 kg micro-batches',
    kilnTemp: '21°C ambient burr pass',
    moisture: '9.1% post-mill',
    cineole: '32.1% (1,8-Cineole)',
    terpinylAcetate: '38.9% (α-Terpinyl Acetate)',
    grade: 'Whole-Pod Cold Burr Grind',
    summary:
      'Milled slowly on chilled granite burrs to avoid frictional heat loss. Includes 15% fine husk fiber to bind aromatics in batters.',
  },
  'KV-25-19': {
    lotCode: 'KV-25-19',
    releaseName: 'Monsoon Late-Harvest Mature Pods',
    parcel: 'South Amphitheatre Plot E',
    elevation: '1,280 meters ASL',
    harvestDate: 'January 08, 2026',
    kilnWindow: '40 hours · Extended slow cure',
    kilnTemp: '46°C peak',
    moisture: '9.2% post-cure',
    cineole: '35.0% (1,8-Cineole)',
    terpinylAcetate: '43.1% (α-Terpinyl Acetate)',
    grade: 'High-Oil Reserve · 8.0mm+',
    summary:
      'Final-round pods left longest on the panicle runner, yielding dark resinous seeds with honeyed spice and lingering warmth.',
  },
  'KV-26-FL': {
    lotCode: 'KV-26-FL',
    releaseName: 'The Kodama Tasting Flight',
    parcel: 'Blocks B, D & E Comparative Set',
    elevation: '1,120m — 1,280m ASL',
    harvestDate: 'Nov 2026 — Jan 2026',
    kilnWindow: '36 — 40 hours across 3 parcels',
    kilnTemp: '46°C — 48°C',
    moisture: '8.9% — 9.6%',
    cineole: '33.8% — 36.5%',
    terpinylAcetate: '39.4% — 43.1%',
    grade: '8mm+ Pods · 7–8mm Pods · Pure Seeds',
    summary:
      'Three calibrated 35g tins packaged side by side to taste how elevation, sieve size, and decortication shift aroma in tea and baking.',
  },
};
