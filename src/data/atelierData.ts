import type { GarmentId, GarmentSize } from './collection';

export interface LookbookChapter {
  id: string;
  roman: string;
  garmentId: GarmentId;
  fabricId: string;
  title: string;
  subtitle: string;
  editorialQuote: string;
  story: string;
  location: string;
  lightingMood: string;
  accentHex: string;
}

export interface CraftArchivePlate {
  id: string;
  code: string;
  title: string;
  atelier: string;
  artisan: string;
  hours: number;
  stitches: string;
  summary: string;
  internalStructure: string;
  outerFinish: string;
  garmentId: GarmentId;
  metrics: { label: string; value: string }[];
}

export interface VipSalonLocation {
  id: string;
  city: string;
  address: string;
  tailor: string;
  specialty: string;
  slots: string[];
}

export interface GarmentReview {
  id: string;
  garmentId: GarmentId;
  author: string;
  location: string;
  rating: number;
  fitVerdict: 'Runs Small' | 'True to Size' | 'Relaxed Drape';
  sizeWorn: GarmentSize;
  occasion: string;
  verifiedType: 'Verified Salon Fitting' | 'Verified Atelier Purchase';
  date: string;
  title: string;
  comment: string;
  subScores: {
    fit: number;
    fabric: number;
    craft: number;
  };
  helpfulCount: number;
}

export const LOOKBOOK_CHAPTERS: LookbookChapter[] = [
  {
    id: 'chapter-nocturne',
    roman: 'I',
    garmentId: 'nocturne-tuxedo',
    fabricId: 'obsidian-velvet',
    title: 'Architecture of Midnight',
    subtitle: 'Look 01 · Nocturne Velvet Tuxedo',
    editorialQuote: '“A shoulder line drawn with the precision of marble, softened by shadow.”',
    story:
      'Cut from dense Como mulberry silk pile velvet, the Nocturne Tuxedo absorbs ambient light while catching warm champagne highlights along its bias-cut duchesse satin lapels.',
    location: 'Place Vendôme · 22:40',
    lightingMood: 'Low-Key Amber Spotlight',
    accentHex: '#c9a96e',
  },
  {
    id: 'chapter-liquid-silk',
    roman: 'II',
    garmentId: 'aurelia-gown',
    fabricId: 'champagne-silk',
    title: 'Fluidity in Motion',
    subtitle: 'Look 02 · Nova Draped Gown',
    editorialQuote: '“Cut at forty-five degrees so every step writes its own geometry.”',
    story:
      'Thirty-momme double-faced charmeuse cascades from an internally boned sweetheart bodice, cinched with hammered gold filigree to move like molten champagne under gala flash.',
    location: 'Palais Garnier Grand Staircase',
    lightingMood: 'Warm Chandelier Specular',
    accentHex: '#d7be92',
  },
  {
    id: 'chapter-opera',
    roman: 'III',
    garmentId: 'sovereign-cape',
    fabricId: 'noir-cashmere',
    title: 'The Sovereign Entrance',
    subtitle: 'Look 03 · Sovereign Evening Cape',
    editorialQuote: '“Silence before the curtain rises—framed by a sculpted opera collar.”',
    story:
      'Double-faced Biella cashmere and silk split-seamed entirely by hand, anchored by a removable hammered brass neck chain and winged shoulder architecture.',
    location: 'Teatro alla Scala · Opening Night',
    lightingMood: 'Cool Moonlight Rim',
    accentHex: '#b8c8e8',
  },
  {
    id: 'chapter-lumiere',
    roman: 'IV',
    garmentId: 'lumiere-corset',
    fabricId: 'champagne-gold',
    title: 'Afterparty Constellation',
    subtitle: 'Look 04 · Lumière Sequined Bustier',
    editorialQuote: '“Fourteen spiral steel channels concealed beneath iridescent light.”',
    story:
      'Thousands of hand-sewn micro-paillettes over silk tulle catch every camera flash, balanced by architectural external boning channels piped in satin.',
    location: 'Private Rooftop Salon · 01:15',
    lightingMood: 'High-Contrast Flash & Neon',
    accentHex: '#e6c88a',
  },
];

export const CRAFT_ARCHIVES: CraftArchivePlate[] = [
  {
    id: 'archive-velvet-loom',
    code: 'ARC-01 · COMO LOOM',
    title: 'Silk-Pile Velvet Weaving',
    atelier: 'Tessitura Serica, Como',
    artisan: 'Maestro Lorenzo Conti',
    hours: 42,
    stitches: '18,400 pile loops / cm²',
    summary:
      'Each meter of NOVA velvet is woven on heritage wooden-shuttle looms using twin warps cut by micro-blades to create a directional luster that shifts from deep void to warm bronze.',
    internalStructure:
      'Hand-basted horsehair chest canvas, domed wool shoulder wadding, and breathable cupro under-collar reinforcement.',
    outerFinish:
      'Directional mulberry silk pile brushed three times against steam rollers with hand-pick-stitched duchesse lapels.',
    garmentId: 'nocturne-tuxedo',
    metrics: [
      { label: 'Pile Density', value: '420 GSM' },
      { label: 'Hand Hours', value: '42 hrs' },
      { label: 'Canvas Layers', value: '3-Ply Horsehair' },
    ],
  },
  {
    id: 'archive-bias-drape',
    code: 'ARC-02 · BIAS TABLE',
    title: '45° Liquid Bias Draping',
    atelier: 'NOVA Haute Salon, Paris',
    artisan: 'Première Main Claire Moreau',
    hours: 58,
    stitches: '11,200 hand-rolled hem stitches',
    summary:
      'Silk charmeuse rests suspended for 72 hours after cutting on the true 45-degree bias so natural gravity settles the sunburst pleats before final hemming.',
    internalStructure:
      'Concealed silk-organza inner bustier with 8 spiral steel stays and silicone-free French grosgrain waist stay.',
    outerFinish:
      'Seamless zero-bulk bias side joins and hand-forged 24k-toned brass waist filigree anchor.',
    garmentId: 'aurelia-gown',
    metrics: [
      { label: 'Silk Weight', value: '30 Momme' },
      { label: 'Rest Cure', value: '72 hrs' },
      { label: 'Hand Hours', value: '58 hrs' },
    ],
  },
  {
    id: 'archive-double-face',
    code: 'ARC-03 · SPLIT SEAM',
    title: 'Double-Faced Cashmere Split',
    atelier: 'Biella & Place Vendôme',
    artisan: 'Maître Tailleur Henri Delacroix',
    hours: 36,
    stitches: '9,600 invisible slip-stitches',
    summary:
      'Two fine layers of cashmere-silk are woven together and painstakingly split by hand along every seam allowance, folded inward, and closed with invisible slip-stitches.',
    internalStructure:
      'Triple-interlined mandarin collar canvas and hidden shoulder yoke suspension tape to carry floor-length drape effortlessly.',
    outerFinish:
      'Identical butter-soft finish inside and out—zero visible lining seams—paired with hammered brass chain hardware.',
    garmentId: 'sovereign-cape',
    metrics: [
      { label: 'Composition', value: '85% Cashmere' },
      { label: 'Seam Finish', value: 'Unlined Split' },
      { label: 'Hand Hours', value: '36 hrs' },
    ],
  },
  {
    id: 'archive-paillette',
    code: 'ARC-04 · EMBROIDERY',
    title: 'Micro-Paillette & Steel Boning',
    atelier: 'Antwerp Embroidery House',
    artisan: 'Director Sofie Vermeulen',
    hours: 64,
    stitches: '24,000 individual sequins',
    summary:
      'Iridescent metallic micro-paillettes are hand-anchored in overlapping fish-scale rows over silk tulle, then mounted atop a bespoke coutil strength corset.',
    internalStructure:
      '14-channel carbon-steel spiral boning encased in cotton coutil with a soft mulberry silk skin lining.',
    outerFinish:
      '8 external satin-piped architectural ribs and multi-angle faceted paillettes tuned for evening camera flash.',
    garmentId: 'lumiere-corset',
    metrics: [
      { label: 'Boning Channels', value: '14 Spiral Steel' },
      { label: 'Paillettes', value: '24,000+' },
      { label: 'Hand Hours', value: '64 hrs' },
    ],
  },
];

export const VIP_SALONS: VipSalonLocation[] = [
  {
    id: 'paris',
    city: 'Paris · Place Vendôme',
    address: '14 Place Vendôme, 75001 Paris',
    tailor: 'Henri Delacroix (Master Tailor)',
    specialty: 'Haute Bespoke Drafting & Gala Tuxedos',
    slots: ['10:30', '13:00', '15:30', '18:00', '20:00 (After-Hours)'],
  },
  {
    id: 'milan',
    city: 'Milan · Via Montenapoleone',
    address: 'Via Montenapoleone 19, 20121 Milano',
    tailor: 'Elena Visconti (Silk Draping Director)',
    specialty: 'Bias-Cut Evening Gowns & Silk Dye Matching',
    slots: ['11:00', '14:00', '16:30', '19:00'],
  },
  {
    id: 'newyork',
    city: 'New York · Upper East Side',
    address: '784 Madison Avenue, New York, NY',
    tailor: 'Julian Mercer (Red-Carpet Stylist)',
    specialty: 'Premiere Dressing & Express 48h Alterations',
    slots: ['10:00', '12:30', '15:00', '17:30', '19:30'],
  },
  {
    id: 'virtual',
    city: 'Private Virtual Atelier',
    address: 'Encrypted 4K Video Suite · Worldwide',
    tailor: 'Claire Moreau (Head of Fit Consulting)',
    specialty: 'Guided 3D Measurements & Textile Swatch Dispatch',
    slots: ['09:00 UTC', '13:00 UTC', '17:00 UTC', '21:00 UTC'],
  },
];

export const INITIAL_REVIEWS: GarmentReview[] = [
  {
    id: 'rev-1',
    garmentId: 'nocturne-tuxedo',
    author: 'Camille Laurent',
    location: 'Paris, FR',
    rating: 5,
    fitVerdict: 'True to Size',
    sizeWorn: 'S',
    occasion: 'Opera Opening Night',
    verifiedType: 'Verified Salon Fitting',
    date: 'Nov 2026',
    title: 'Architectural shoulders that feel weightless',
    comment:
      'Tried this in the 3D Atelier and booked Place Vendôme for a final sleeve hem. The roped shoulder gives incredible posture without feeling stiff, and the velvet shifts from obsidian to warm bronze under candlelight.',
    subScores: { fit: 5, fabric: 5, craft: 5 },
    helpfulCount: 24,
  },
  {
    id: 'rev-2',
    garmentId: 'nocturne-tuxedo',
    author: 'Devon Vance',
    location: 'New York, US',
    rating: 5,
    fitVerdict: 'True to Size',
    sizeWorn: 'M',
    occasion: 'Black-Tie Gala',
    verifiedType: 'Verified Atelier Purchase',
    date: 'Oct 2026',
    title: 'Satin lapel roll is true couture standard',
    comment:
      'Used the Live Try-On in Bordeaux Velvet first—color matching in person was spot on. Buttons and interior silk jacquard lining rival heritage bespoke houses.',
    subScores: { fit: 5, fabric: 5, craft: 5 },
    helpfulCount: 16,
  },
  {
    id: 'rev-3',
    garmentId: 'aurelia-gown',
    author: 'Sofia Lindqvist',
    location: 'Stockholm, SE',
    rating: 5,
    fitVerdict: 'True to Size',
    sizeWorn: 'XS',
    occasion: 'Red Carpet Premiere',
    verifiedType: 'Verified Atelier Purchase',
    date: 'Dec 2026',
    title: 'Moves like liquid champagne on camera',
    comment:
      'The internal silk bustier stays anchored all evening with zero shifting. The 30-momme charmeuse pleats photographed cleanly under flash without wrinkling.',
    subScores: { fit: 5, fabric: 5, craft: 5 },
    helpfulCount: 31,
  },
  {
    id: 'rev-4',
    garmentId: 'aurelia-gown',
    author: 'Aria Chen',
    location: 'London, UK',
    rating: 4,
    fitVerdict: 'Runs Small',
    sizeWorn: 'M',
    occasion: 'Charity Gala',
    verifiedType: 'Verified Salon Fitting',
    date: 'Nov 2026',
    title: 'Sculpted bodice—consult the Size Guide for ribcage',
    comment:
      'Stunning bias drape. Because the inner corsetry is structured, I followed the NOVA Size Consultant to size up from S to M and the waist cinch sat effortlessly.',
    subScores: { fit: 4, fabric: 5, craft: 5 },
    helpfulCount: 19,
  },
  {
    id: 'rev-5',
    garmentId: 'sovereign-cape',
    author: 'Nadia Al-Mansoor',
    location: 'Milan, IT',
    rating: 5,
    fitVerdict: 'Relaxed Drape',
    sizeWorn: 'Bespoke',
    occasion: 'Symphony Premiere',
    verifiedType: 'Verified Salon Fitting',
    date: 'Nov 2026',
    title: 'Unmatched drama from the stand opera collar',
    comment:
      'Ordered in Alabaster Double-Face with custom hem length via the Bag measurement form. The split-seam cashmere has zero bulk and drapes over evening gowns cleanly.',
    subScores: { fit: 5, fabric: 5, craft: 5 },
    helpfulCount: 14,
  },
  {
    id: 'rev-6',
    garmentId: 'lumiere-corset',
    author: 'Margaux Delisle',
    location: 'Geneva, CH',
    rating: 5,
    fitVerdict: 'True to Size',
    sizeWorn: 'S',
    occasion: 'Midnight Afterparty',
    verifiedType: 'Verified Atelier Purchase',
    date: 'Dec 2026',
    title: '14-channel boning is surprisingly comfortable',
    comment:
      'The micro-paillettes look identical to the 360° macro zoom preview. Paired with tailored black trousers for a sleek afterparty silhouette.',
    subScores: { fit: 5, fabric: 5, craft: 5 },
    helpfulCount: 22,
  },
];
