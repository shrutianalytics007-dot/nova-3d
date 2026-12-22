export type GarmentId =
  | 'nocturne-tuxedo'
  | 'aurelia-gown'
  | 'sovereign-cape'
  | 'lumiere-corset';

export type WeaveType = 'velvet' | 'silk' | 'wool' | 'sequin';

export type CameraPresetId = 'full' | 'detail' | 'macro' | 'profile';

export type GarmentSize = 'XS' | 'S' | 'M' | 'L' | 'Bespoke';

export interface FabricPreset {
  id: string;
  name: string;
  swatchHex: string;
  color: string;
  accentColor: string;
  sheenColor: string;
  sheen: number;
  sheenRoughness: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  iridescence: number;
  weave: WeaveType;
}

export interface CameraPreset {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface GarmentSpecifications {
  composition: string;
  lining: string;
  origin: string;
  care: string;
  silhouetteCut: string;
  leadTime: string;
  weightGrams: string;
}

export interface GarmentItem {
  id: GarmentId;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  edition: string;
  description: string;
  craftNotes: string[];
  specifications: GarmentSpecifications;
  fabrics: FabricPreset[];
  /** Try-on calibration relative to shoulder midpoint */
  tryOn: {
    baseScale: number;
    offsetY: number;
    shoulderSpanMeters: number;
  };
  /** Highlight hotspot coordinates in 3D atelier space */
  hotspots: {
    id: string;
    label: string;
    detail: string;
    position: [number, number, number];
  }[];
}

export interface SizeChartRow {
  size: GarmentSize;
  eu: string;
  us: string;
  uk: string;
  chestCm: [number, number];
  waistCm: [number, number];
  hipCm: [number, number];
  shoulderCm: number;
  notes: string;
}

export interface CuratedColorSwatch {
  id: string;
  name: string;
  hex: string;
}

export const CURATED_ATELIER_SWATCHES: CuratedColorSwatch[] = [
  { id: 'nova-obsidian', name: 'Nocturnal Obsidian', hex: '#14141a' },
  { id: 'nova-champagne', name: 'Nova Champagne', hex: '#d4b475' },
  { id: 'nova-ivory', name: 'Alabaster Ivory', hex: '#eae2d4' },
  { id: 'nova-bordeaux', name: 'Velvet Bordeaux', hex: '#581623' },
  { id: 'nova-emerald', name: 'Deep Emerald', hex: '#124033' },
  { id: 'nova-sapphire', name: 'Midnight Sapphire', hex: '#17294a' },
  { id: 'nova-amethyst', name: 'Imperial Plum', hex: '#3d193b' },
  { id: 'nova-rose', name: 'Rose Bronze', hex: '#9d625a' },
];

export const SIZE_CONSULTING_CHART: SizeChartRow[] = [
  {
    size: 'XS',
    eu: '34',
    us: '0–2',
    uk: '6',
    chestCm: [78, 83],
    waistCm: [60, 65],
    hipCm: [86, 91],
    shoulderCm: 38,
    notes: 'Close sculpted silhouette with minimal ease through the waist.',
  },
  {
    size: 'S',
    eu: '36',
    us: '4',
    uk: '8',
    chestCm: [84, 88],
    waistCm: [66, 70],
    hipCm: [92, 96],
    shoulderCm: 39.5,
    notes: 'Tailored atelier fit balancing structured shoulders and clean drape.',
  },
  {
    size: 'M',
    eu: '38',
    us: '6–8',
    uk: '10',
    chestCm: [89, 94],
    waistCm: [71, 76],
    hipCm: [97, 102],
    shoulderCm: 41,
    notes: 'NOVA house standard cut; ideal for effortless evening movement.',
  },
  {
    size: 'L',
    eu: '40–42',
    us: '10–12',
    uk: '12–14',
    chestCm: [95, 102],
    waistCm: [77, 84],
    hipCm: [103, 110],
    shoulderCm: 43,
    notes: 'Relaxed architectural ease with generous shoulder and hem drape.',
  },
  {
    size: 'Bespoke',
    eu: 'Custom',
    us: 'Made to Measure',
    uk: 'Bespoke',
    chestCm: [74, 122],
    waistCm: [56, 106],
    hipCm: [82, 128],
    shoulderCm: 44,
    notes: 'Individually drafted paper pattern from your exact NOVA atelier measurements.',
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'full',
    label: 'Full Silhouette',
    position: [0, 0.55, 3.6],
    target: [0, 0.2, 0],
  },
  {
    id: 'detail',
    label: 'Upper Tailoring',
    position: [0.65, 0.95, 2.05],
    target: [0, 0.65, 0],
  },
  {
    id: 'macro',
    label: 'Fabric Macro',
    position: [-0.45, 0.68, 1.35],
    target: [0, 0.58, 0.08],
  },
  {
    id: 'profile',
    label: 'Runway Profile',
    position: [2.95, 0.6, 1.45],
    target: [0, 0.25, 0],
  },
];

export const SIZE_SCALE_MAP: Record<GarmentSize, { xz: number; y: number; fitLabel: string }> = {
  XS: { xz: 0.93, y: 0.97, fitLabel: 'Close Sculpted Fit · 34 EU' },
  S: { xz: 0.97, y: 0.99, fitLabel: 'Tailored Fit · 36 EU' },
  M: { xz: 1.0, y: 1.0, fitLabel: 'NOVA Standard · 38 EU' },
  L: { xz: 1.06, y: 1.02, fitLabel: 'Relaxed Drape · 40 EU' },
  Bespoke: { xz: 1.02, y: 1.03, fitLabel: 'NOVA Made to Measure' },
};

export const COLLECTION: GarmentItem[] = [
  {
    id: 'nocturne-tuxedo',
    name: 'Nocturne Velvet Tuxedo',
    subtitle: 'Double-Breasted Evening Jacket',
    category: 'Evening Tailoring',
    price: 3450,
    edition: 'NOVA Atelier Run · 01 / 40',
    description:
      'Architectural hourglass tailoring sculpted in dense Italian pile velvet with silk-faced peaked lapels and brushed champagne-gold hardware.',
    craftNotes: [
      'Hand-padded roped shoulders',
      'Silk-satin peaked lapel facing',
      '24k-toned brushed brass buttons',
    ],
    specifications: {
      composition: '82% Mulberry Silk Pile Velvet, 18% Cupro Structural Weave',
      lining: '100% Jacquard Signature NOVA Habotai Silk',
      origin: 'Drafted in Paris · Hand-loomed Velvet from Como, Italy',
      care: 'Specialist couture dry clean only; steam gently from reverse',
      silhouetteCut: 'Cinched hourglass waist with roped architectural shoulder',
      leadTime: 'Ready-to-ship in 48h · Bespoke tailoring 14 days',
      weightGrams: '680 g (Structured Canvas)',
    },
    tryOn: {
      baseScale: 1.0,
      offsetY: -0.34,
      shoulderSpanMeters: 0.44,
    },
    hotspots: [
      {
        id: 'lapel',
        label: 'Peaked Silk Lapel',
        detail: 'Bias-cut duchesse satin facing with hand-pick-stitched roll.',
        position: [0.16, 0.72, 0.24],
      },
      {
        id: 'shoulder',
        label: 'Roped Shoulder',
        detail: 'Horsehair canvas chest structure for crisp architectural poise.',
        position: [-0.32, 0.92, 0.05],
      },
      {
        id: 'clasp',
        label: 'Gilded Closure',
        detail: 'Custom-cast brass crest buttons with recessed satin shanks.',
        position: [0.07, 0.42, 0.25],
      },
    ],
    fabrics: [
      {
        id: 'obsidian-velvet',
        name: 'Obsidian Velvet',
        swatchHex: '#15151b',
        color: '#141419',
        accentColor: '#1f1f27',
        sheenColor: '#9c8660',
        sheen: 0.95,
        sheenRoughness: 0.35,
        roughness: 0.78,
        metalness: 0.04,
        clearcoat: 0.05,
        iridescence: 0.08,
        weave: 'velvet',
      },
      {
        id: 'bordeaux-velvet',
        name: 'Bordeaux Velvet',
        swatchHex: '#4f1622',
        color: '#46101b',
        accentColor: '#1b0b10',
        sheenColor: '#d97b8c',
        sheen: 1.0,
        sheenRoughness: 0.32,
        roughness: 0.72,
        metalness: 0.05,
        clearcoat: 0.08,
        iridescence: 0.12,
        weave: 'velvet',
      },
      {
        id: 'ivory-barathea',
        name: 'Ivory Wool Barathea',
        swatchHex: '#ebe3d5',
        color: '#e8dfd0',
        accentColor: '#d7cab6',
        sheenColor: '#ffffff',
        sheen: 0.45,
        sheenRoughness: 0.55,
        roughness: 0.62,
        metalness: 0.02,
        clearcoat: 0.04,
        iridescence: 0.0,
        weave: 'wool',
      },
      {
        id: 'midnight-sapphire',
        name: 'Midnight Sapphire',
        swatchHex: '#172744',
        color: '#132038',
        accentColor: '#0c1321',
        sheenColor: '#7ca2e0',
        sheen: 0.92,
        sheenRoughness: 0.34,
        roughness: 0.74,
        metalness: 0.06,
        clearcoat: 0.06,
        iridescence: 0.1,
        weave: 'velvet',
      },
    ],
  },
  {
    id: 'aurelia-gown',
    name: 'Nova Draped Gown',
    subtitle: 'Bias-Cut Liquid Silk Evening Dress',
    category: 'Gala Couture',
    price: 4900,
    edition: 'NOVA Red Carpet · 02 / 25',
    description:
      'Floor-grazing bias-cut gown engineered for liquid movement under evening spotlights, anchored by a sculpted sweetheart bodice and golden waist hardware.',
    craftNotes: [
      '45-degree bias drape for fluid sway',
      'Internal corseted silk lining',
      'Micro-pleated column skirt',
    ],
    specifications: {
      composition: '100% Double-Faced Heavy Charmeuse Mulberry Silk (30 Momme)',
      lining: '100% Silk Organza Internal Corsetry & Crêpe de Chine Skirt Lining',
      origin: 'Draped & Pleated in Milan · Finished at NOVA Atelier',
      care: 'Professional silk dry clean; store hung on padded satin hanger',
      silhouetteCut: '45° bias fluid column with sculpted sweetheart bustier',
      leadTime: 'Ready-to-ship in 72h · Bespoke hem & bodice 18 days',
      weightGrams: '540 g (Fluid Drape)',
    },
    tryOn: {
      baseScale: 1.04,
      offsetY: -0.62,
      shoulderSpanMeters: 0.4,
    },
    hotspots: [
      {
        id: 'bodice',
        label: 'Sweetheart Bodice',
        detail: 'Internal silk-wrapped boning sculpts the bust without visible seams.',
        position: [0.0, 0.74, 0.22],
      },
      {
        id: 'waist',
        label: 'Gilded Waist Cinch',
        detail: 'Hand-finished champagne gold filigree belt detail.',
        position: [0.14, 0.42, 0.18],
      },
      {
        id: 'skirt',
        label: 'Pleated Silk Column',
        detail: 'Sunburst pleats catch specular highlights with every step.',
        position: [-0.18, -0.25, 0.28],
      },
    ],
    fabrics: [
      {
        id: 'champagne-silk',
        name: 'Champagne Liquid Silk',
        swatchHex: '#d7be92',
        color: '#d4ba8d',
        accentColor: '#e8d6b3',
        sheenColor: '#fff6e5',
        sheen: 0.85,
        sheenRoughness: 0.2,
        roughness: 0.28,
        metalness: 0.18,
        clearcoat: 0.35,
        iridescence: 0.35,
        weave: 'silk',
      },
      {
        id: 'obsidian-satin',
        name: 'Obsidian Duchesse Satin',
        swatchHex: '#18181f',
        color: '#16161c',
        accentColor: '#2b2a34',
        sheenColor: '#cbb082',
        sheen: 0.9,
        sheenRoughness: 0.22,
        roughness: 0.26,
        metalness: 0.16,
        clearcoat: 0.42,
        iridescence: 0.22,
        weave: 'silk',
      },
      {
        id: 'emerald-silk',
        name: 'Emerald Charmeuse',
        swatchHex: '#134234',
        color: '#0f382c',
        accentColor: '#1f5e4b',
        sheenColor: '#7be3be',
        sheen: 0.88,
        sheenRoughness: 0.22,
        roughness: 0.28,
        metalness: 0.15,
        clearcoat: 0.38,
        iridescence: 0.38,
        weave: 'silk',
      },
      {
        id: 'crimson-satin',
        name: 'Rouge Couture Satin',
        swatchHex: '#7a1724',
        color: '#6b121e',
        accentColor: '#9c2434',
        sheenColor: '#ff9ca8',
        sheen: 0.9,
        sheenRoughness: 0.22,
        roughness: 0.27,
        metalness: 0.14,
        clearcoat: 0.38,
        iridescence: 0.25,
        weave: 'silk',
      },
    ],
  },
  {
    id: 'sovereign-cape',
    name: 'Sovereign Evening Cape',
    subtitle: 'Architectural Opera Coat',
    category: 'Runway Outerwear',
    price: 4200,
    edition: 'NOVA Atelier Run · 03 / 30',
    description:
      'Commanding floor-skimming opera cape featuring a sculpted mandarin stand collar, winged shoulder architecture, and a hammered gold chain clasp.',
    craftNotes: [
      'Sculpted high stand collar',
      'Double-faced cashmere & silk blend',
      'Removable hammered gold collar chain',
    ],
    specifications: {
      composition: '85% Virgin Cashmere, 15% Mulberry Silk Double-Face Felt',
      lining: 'Unlined hand-split double-faced seams with silk collar facing',
      origin: 'Woven in Biella, Italy · Hand-finished in Paris',
      care: 'Dry clean only; detach hammered brass chain prior to care',
      silhouetteCut: 'Sweeping A-line opera drape with triple-interlined stand collar',
      leadTime: 'Ready-to-ship in 48h · Bespoke length adjustment 10 days',
      weightGrams: '940 g (Double-Face)',
    },
    tryOn: {
      baseScale: 1.08,
      offsetY: -0.45,
      shoulderSpanMeters: 0.48,
    },
    hotspots: [
      {
        id: 'collar',
        label: 'Stand Opera Collar',
        detail: 'Triple-interlined collar frames the neckline with architectural crispness.',
        position: [0.0, 0.98, 0.15],
      },
      {
        id: 'chain',
        label: 'Hammered Gold Clasp',
        detail: 'Sculpted brass neck chain anchoring the front cape panels.',
        position: [0.0, 0.84, 0.22],
      },
      {
        id: 'wing',
        label: 'Draped Shoulder Wing',
        detail: 'Seamless single-pattern outer panel creates dramatic silhouette sweep.',
        position: [-0.42, 0.45, 0.08],
      },
    ],
    fabrics: [
      {
        id: 'noir-cashmere',
        name: 'Noir Cashmere Wool',
        swatchHex: '#151518',
        color: '#131316',
        accentColor: '#c9a96e',
        sheenColor: '#8d7a5b',
        sheen: 0.6,
        sheenRoughness: 0.48,
        roughness: 0.7,
        metalness: 0.03,
        clearcoat: 0.02,
        iridescence: 0.04,
        weave: 'wool',
      },
      {
        id: 'alabaster-wool',
        name: 'Alabaster Double-Face',
        swatchHex: '#ece6da',
        color: '#eae2d4',
        accentColor: '#c9a96e',
        sheenColor: '#ffffff',
        sheen: 0.55,
        sheenRoughness: 0.5,
        roughness: 0.65,
        metalness: 0.02,
        clearcoat: 0.03,
        iridescence: 0.0,
        weave: 'wool',
      },
      {
        id: 'plum-velvet',
        name: 'Imperial Plum Velvet',
        swatchHex: '#381736',
        color: '#30122e',
        accentColor: '#d9b578',
        sheenColor: '#c48bc0',
        sheen: 0.95,
        sheenRoughness: 0.34,
        roughness: 0.76,
        metalness: 0.04,
        clearcoat: 0.06,
        iridescence: 0.14,
        weave: 'velvet',
      },
    ],
  },
  {
    id: 'lumiere-corset',
    name: 'Lumière Sequined Bustier',
    subtitle: 'Sculpted Metallic Couture Bodice',
    category: 'Cocktail & Afterparty',
    price: 2680,
    edition: 'NOVA Limited · 04 / 50',
    description:
      'Hand-embroidered micro-sequin corset sculpted with architectural boning channels, satin waist piping, and iridescent light-catching facets.',
    craftNotes: [
      '14-channel spiral steel boning',
      'Micro-paillette iridescent overlay',
      'Satin-bound sweetheart neckline',
    ],
    specifications: {
      composition: 'Hand-sewn Metallic Micro-Paillettes over Silk Tulle',
      lining: '100% Cotton Coutil Strength Layer + Silk Satin Skin Lining',
      origin: 'Embroidered in Antwerp · Boned & Fitted at NOVA Atelier',
      care: 'Spot clean lining or specialist couture care; store flat',
      silhouetteCut: 'Sculpted hourglass basque waist with sweetheart bustline',
      leadTime: 'Ready-to-ship in 48h · Custom rib & bust contour 12 days',
      weightGrams: '420 g (Steel-Boned)',
    },
    tryOn: {
      baseScale: 0.96,
      offsetY: -0.28,
      shoulderSpanMeters: 0.39,
    },
    hotspots: [
      {
        id: 'boning',
        label: 'Couture Boning Channels',
        detail: 'Eight external metallic-piped ribs define the hourglass silhouette.',
        position: [0.12, 0.58, 0.22],
      },
      {
        id: 'sequins',
        label: 'Micro-Paillette Mesh',
        detail: 'Specially textured reflective surface engineered for evening flash & stage lighting.',
        position: [-0.14, 0.66, 0.21],
      },
    ],
    fabrics: [
      {
        id: 'champagne-gold',
        name: 'Gilded Champagne Sequin',
        swatchHex: '#c9a96e',
        color: '#c29e5e',
        accentColor: '#f2dfb8',
        sheenColor: '#fff1d0',
        sheen: 0.75,
        sheenRoughness: 0.18,
        roughness: 0.24,
        metalness: 0.72,
        clearcoat: 0.65,
        iridescence: 0.55,
        weave: 'sequin',
      },
      {
        id: 'onyx-sequin',
        name: 'Onyx Metallic Paillette',
        swatchHex: '#202229',
        color: '#1c1e26',
        accentColor: '#a6926a',
        sheenColor: '#98a6c8',
        sheen: 0.8,
        sheenRoughness: 0.2,
        roughness: 0.26,
        metalness: 0.68,
        clearcoat: 0.6,
        iridescence: 0.48,
        weave: 'sequin',
      },
      {
        id: 'rose-bronze',
        name: 'Rose Bronze Jacquard',
        swatchHex: '#9d625a',
        color: '#8f554e',
        accentColor: '#e8c4b8',
        sheenColor: '#ffd9cf',
        sheen: 0.78,
        sheenRoughness: 0.2,
        roughness: 0.26,
        metalness: 0.64,
        clearcoat: 0.55,
        iridescence: 0.5,
        weave: 'sequin',
      },
    ],
  },
];
