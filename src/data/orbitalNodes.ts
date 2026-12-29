import type { GarmentId } from './collection';
import type { NodeConfigJson } from '@/types/database';

export interface OrbitalVariantSpec {
  id: string;
  sku: string;
  title: string;
  size: string;
  colorName: string;
  colorHex: string;
  priceCents: number;
  stockQuantity: number;
}

export interface OrbitalNodeSpec {
  id: string;
  garmentId: GarmentId;
  slug: string;
  sku: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  priceCents: number;
  telemetry: {
    fabricWeight: string;
    weave: NodeConfigJson['weave'];
    weaveSpec: string;
    fitScale: string;
    tensileIndex: string;
    originAtelier: string;
  };
  orbit: {
    radius: number;
    speed: number;
    phase: number;
    inclination: number;
  };
  variants: OrbitalVariantSpec[];
}

export const ORBITAL_NODES: OrbitalNodeSpec[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    garmentId: 'nocturne-tuxedo',
    slug: 'nocturne-velvet-tuxedo',
    sku: 'NV-ORB-01',
    title: 'Nocturne Velvet Tuxedo',
    subtitle: '420 GSM Mulberry Silk-Pile Architecture',
    category: 'Evening Tailoring',
    description:
      'Precision-draped double-breasted evening jacket engineered with 3-ply horsehair chest canvas and bias-cut duchesse satin lapels.',
    priceCents: 345000,
    telemetry: {
      fabricWeight: '420 GSM',
      weave: 'velvet',
      weaveSpec: '18,400 pile loops / cm² · Twin-Warp Cut',
      fitScale: 'Sculpted · EU 34–42',
      tensileIndex: '0.94 Structural Poise',
      originAtelier: 'Como Loom · Paris Drafting',
    },
    orbit: {
      radius: 2.15,
      speed: 0.24,
      phase: 0.0,
      inclination: 0.14,
    },
    variants: [
      {
        id: '22222222-2222-4222-8222-222222222101',
        sku: 'NV-ORB-01-OBS-M',
        title: 'Obsidian Velvet · M',
        size: 'M',
        colorName: 'Obsidian',
        colorHex: '#141419',
        priceCents: 345000,
        stockQuantity: 12,
      },
      {
        id: '22222222-2222-4222-8222-222222222102',
        sku: 'NV-ORB-01-BRD-S',
        title: 'Bordeaux Velvet · S',
        size: 'S',
        colorName: 'Bordeaux',
        colorHex: '#46101b',
        priceCents: 345000,
        stockQuantity: 8,
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    garmentId: 'aurelia-gown',
    slug: 'nova-draped-gown',
    sku: 'NV-ORB-02',
    title: 'Nova Bias-Cut Gown',
    subtitle: '30 Momme Liquid Charmeuse Column',
    category: 'Gala Couture',
    description:
      'Cut on the true 45-degree bias and suspended 72 hours prior to hemming for fluid movement and controlled specular highlights.',
    priceCents: 490000,
    telemetry: {
      fabricWeight: '30 Momme (129 GSM)',
      weave: 'silk',
      weaveSpec: '45° Bias Twill · Double-Faced Charmeuse',
      fitScale: 'True to Spec · EU 34–42',
      tensileIndex: '0.62 Fluid Drape',
      originAtelier: 'Milan Drapery · Paris Salon',
    },
    orbit: {
      radius: 2.65,
      speed: 0.19,
      phase: 1.57,
      inclination: -0.18,
    },
    variants: [
      {
        id: '22222222-2222-4222-8222-222222222201',
        sku: 'NV-ORB-02-CHM-S',
        title: 'Champagne Silk · S',
        size: 'S',
        colorName: 'Champagne',
        colorHex: '#d4ba8d',
        priceCents: 490000,
        stockQuantity: 6,
      },
      {
        id: '22222222-2222-4222-8222-222222222202',
        sku: 'NV-ORB-02-EMR-M',
        title: 'Emerald Charmeuse · M',
        size: 'M',
        colorName: 'Emerald',
        colorHex: '#0f382c',
        priceCents: 490000,
        stockQuantity: 5,
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    garmentId: 'sovereign-cape',
    slug: 'sovereign-evening-cape',
    sku: 'NV-ORB-03',
    title: 'Sovereign Opera Cape',
    subtitle: '85/15 Double-Faced Cashmere-Silk',
    category: 'Outerwear Architecture',
    description:
      'Hand-split double-faced cashmere seams closed with 9,600 invisible slip-stitches, anchored by a hammered brass collar clasp.',
    priceCents: 420000,
    telemetry: {
      fabricWeight: '510 GSM',
      weave: 'wool',
      weaveSpec: 'Hand-Split Double-Face Cashmere-Silk',
      fitScale: 'Relaxed Drape · M / L / Bespoke',
      tensileIndex: '0.88 Thermal Drape',
      originAtelier: 'Biella Mill · Place Vendôme',
    },
    orbit: {
      radius: 3.05,
      speed: 0.15,
      phase: 3.14,
      inclination: 0.22,
    },
    variants: [
      {
        id: '22222222-2222-4222-8222-222222222301',
        sku: 'NV-ORB-03-NOI-M',
        title: 'Noir Cashmere · M',
        size: 'M',
        colorName: 'Noir',
        colorHex: '#131316',
        priceCents: 420000,
        stockQuantity: 9,
      },
      {
        id: '22222222-2222-4222-8222-222222222302',
        sku: 'NV-ORB-03-ALB-L',
        title: 'Alabaster Wool · L',
        size: 'L',
        colorName: 'Alabaster',
        colorHex: '#eae2d4',
        priceCents: 420000,
        stockQuantity: 4,
      },
    ],
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    garmentId: 'lumiere-corset',
    slug: 'lumiere-sequined-bustier',
    sku: 'NV-ORB-04',
    title: 'Lumière Steel-Boned Bustier',
    subtitle: '14-Channel Spiral Steel & Micro-Paillette',
    category: 'Cocktail Engineering',
    description:
      'Hand-anchored iridescent micro-paillettes over silk tulle mounted atop a 14-channel carbon-steel coutil core.',
    priceCents: 268000,
    telemetry: {
      fabricWeight: '380 GSM',
      weave: 'sequin',
      weaveSpec: '24,000 Faceted Paillettes / Silk Tulle',
      fitScale: 'Precision Corseted · EU 34–40',
      tensileIndex: '0.98 Compression Core',
      originAtelier: 'Antwerp Embroidery · Paris',
    },
    orbit: {
      radius: 1.75,
      speed: 0.29,
      phase: 4.71,
      inclination: -0.12,
    },
    variants: [
      {
        id: '22222222-2222-4222-8222-222222222401',
        sku: 'NV-ORB-04-GLD-S',
        title: 'Gilded Champagne · S',
        size: 'S',
        colorName: 'Gilded',
        colorHex: '#c29e5e',
        priceCents: 268000,
        stockQuantity: 10,
      },
      {
        id: '22222222-2222-4222-8222-222222222402',
        sku: 'NV-ORB-04-ONX-M',
        title: 'Onyx Paillette · M',
        size: 'M',
        colorName: 'Onyx',
        colorHex: '#1c1e26',
        priceCents: 268000,
        stockQuantity: 7,
      },
    ],
  },
];
