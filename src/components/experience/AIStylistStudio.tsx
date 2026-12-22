import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Camera,
  Compass,
  ShoppingBag,
  Wand2,
} from 'lucide-react';
import { COLLECTION, type GarmentId } from '../../data/collection';
import { useStore } from '../../store/useStore';

type Occasion = 'gala' | 'premiere' | 'opera' | 'afterparty';
type Lighting = 'candlelight' | 'flash' | 'moonlight';
type SilhouetteMood = 'tailored' | 'liquid' | 'dramatic';

interface StylingRecommendation {
  garmentId: GarmentId;
  fabricId: string;
  customHex: string;
  headline: string;
  rationale: string;
  accessories: {
    hardware: string;
    footwear: string;
    clutch: string;
    fragrance: string;
  };
  confidence: number;
}

const OCCASIONS: { id: Occasion; label: string; sub: string }[] = [
  { id: 'gala', label: 'Black-Tie Gala', sub: 'Grand ballroom & formal dining' },
  { id: 'premiere', label: 'Red Carpet Premiere', sub: 'Step-and-repeat camera flash' },
  { id: 'opera', label: 'Opera Opening Night', sub: 'Velvet boxes & winter promenade' },
  { id: 'afterparty', label: 'Midnight Afterparty', sub: 'Private penthouse & cocktail' },
];

const LIGHTINGS: { id: Lighting; label: string }[] = [
  { id: 'candlelight', label: 'Warm Candlelight' },
  { id: 'flash', label: 'Editorial Flash' },
  { id: 'moonlight', label: 'Cool Gallery Spot' },
];

const MOODS: { id: SilhouetteMood; label: string }[] = [
  { id: 'tailored', label: 'Architectural Tailored' },
  { id: 'liquid', label: 'Liquid Bias Drape' },
  { id: 'dramatic', label: 'Sovereign Volume' },
];

function computeStyling(
  occasion: Occasion,
  lighting: Lighting,
  mood: SilhouetteMood,
): StylingRecommendation {
  if (mood === 'dramatic' || occasion === 'opera') {
    const hex = lighting === 'candlelight' ? '#381736' : '#151518';
    return {
      garmentId: 'sovereign-cape',
      fabricId: lighting === 'candlelight' ? 'plum-velvet' : 'noir-cashmere',
      customHex: hex,
      headline: 'Regal Opera Silhouette',
      rationale:
        'A high mandarin collar frames your neckline cleanly in cold evening air while the split-seam drape sweeps dramatically over any inner gown.',
      accessories: {
        hardware: 'Hammered 24k Champagne Brass Chain',
        footwear: '105mm Pointed Satin Slingback',
        clutch: 'Obsidian Minaudière with Gold Clasp',
        fragrance: 'Smoked Oud, Black Fig & Bergamot',
      },
      confidence: 98,
    };
  }

  if (occasion === 'afterparty' || (occasion === 'premiere' && mood === 'tailored')) {
    if (occasion === 'afterparty') {
      return {
        garmentId: 'lumiere-corset',
        fabricId: lighting === 'moonlight' ? 'onyx-sequin' : 'champagne-gold',
        customHex: lighting === 'moonlight' ? '#1c1e26' : '#c9a96e',
        headline: 'Sculpted Paillette Hourglass',
        rationale:
          'Micro-paillettes engineered to scatter low-light reflections while 14-channel steel boning maintains crisp posture past midnight.',
        accessories: {
          hardware: 'Brushed Onyx & Champagne Piping',
          footwear: '95mm Metallic Strappy Sandal',
          clutch: 'Micro Sculpted Brass Frame Bag',
          fragrance: 'Ambergris, Saffron & White Cedar',
        },
        confidence: 97,
      };
    }
  }

  if (mood === 'liquid' || occasion === 'premiere') {
    const fab =
      lighting === 'moonlight'
        ? 'emerald-silk'
        : lighting === 'flash'
          ? 'obsidian-satin'
          : 'champagne-silk';
    const hex =
      lighting === 'moonlight'
        ? '#124033'
        : lighting === 'flash'
          ? '#18181f'
          : '#d7be92';

    return {
      garmentId: 'aurelia-gown',
      fabricId: fab,
      customHex: hex,
      headline: '45° Bias Luminance Look',
      rationale:
        'Thirty-momme charmeuse reflects specular highlights cleanly without glare under flash while the internal silk bustier anchors the waist.',
      accessories: {
        hardware: 'Sculpted Champagne Filigree Waist Cinch',
        footwear: '100mm Champagne Silk Mule',
        clutch: 'Pleated Liquid Satin Pouch',
        fragrance: 'Iris Pallida, Tonka & Warm Suede',
      },
      confidence: 99,
    };
  }

  // Default tailored black-tie tuxedo
  const fab =
    lighting === 'candlelight'
      ? 'bordeaux-velvet'
      : lighting === 'moonlight'
        ? 'midnight-sapphire'
        : 'obsidian-velvet';
  const hex =
    lighting === 'candlelight'
      ? '#4f1622'
      : lighting === 'moonlight'
        ? '#172744'
        : '#15151b';

  return {
    garmentId: 'nocturne-tuxedo',
    fabricId: fab,
    customHex: hex,
    headline: 'Monolithic Evening Tailoring',
    rationale:
      'Directional Italian silk-pile velvet deepens in low light while the duchesse satin peaked lapels frame the collarbone with crisp contrast.',
    accessories: {
      hardware: 'Custom-Cast Brushed Brass Crest Buttons',
      footwear: '90mm Patent Obsidian Pump',
      clutch: 'Structured Box Clutch in Silk Faille',
      fragrance: 'Black Pepper, Vetiver & Incense',
    },
    confidence: 98,
  };
}

export function AIStylistStudio() {
  const [occasion, setOccasion] = useState<Occasion>('gala');
  const [lighting, setLighting] = useState<Lighting>('candlelight');
  const [mood, setMood] = useState<SilhouetteMood>('tailored');

  const selectGarment = useStore((s) => s.selectGarment);
  const selectFabric = useStore((s) => s.selectFabric);
  const setCustomColor = useStore((s) => s.setCustomColor);
  const setMode = useStore((s) => s.setMode);
  const addToBag = useStore((s) => s.addToBag);

  const rec = useMemo(
    () => computeStyling(occasion, lighting, mood),
    [occasion, lighting, mood],
  );

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === rec.garmentId) ?? COLLECTION[0],
    [rec.garmentId],
  );

  const applyLook = (targetMode: 'atelier' | 'tryon') => {
    selectGarment(rec.garmentId);
    selectFabric(rec.garmentId, rec.fabricId);
    setCustomColor(rec.garmentId, rec.customHex);
    setMode(targetMode);
  };

  return (
    <div className="h-full w-full overflow-y-auto bg-[#08080a] pt-24 pb-20">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#c9a96e]">
              <Wand2 className="h-3.5 w-3.5" />
              NOVA AI Virtual Styling
            </p>
            <h1 className="font-editorial mt-2 text-4xl text-[#f5f0e6] md:text-5xl">
              Curate Your Evening Silhouette
            </h1>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-[#b4a792]">
            Select your event context, lighting environment, and tailoring mood. NOVA
            synthesizes a calibrated textile, colourway, and accessory pairing.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="luxury-glass space-y-6 rounded-2xl p-6 lg:col-span-5">
            <div>
              <p className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                01 · Event Occasion
              </p>
              <div className="grid gap-2">
                {OCCASIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOccasion(item.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      occasion === item.id
                        ? 'border-[#c9a96e] bg-[#c9a96e]/12'
                        : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                    }`}
                  >
                    <p className="text-xs font-medium text-[#f5f0e6]">{item.label}</p>
                    <p className="text-[11px] text-[#9e9689]">{item.sub}</p>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                02 · Venue Lighting
              </p>
              <div className="grid grid-cols-3 gap-2">
                {LIGHTINGS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLighting(item.id)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] transition ${
                      lighting === item.id
                        ? 'border-[#c9a96e] bg-[#c9a96e] font-semibold text-[#08080a]'
                        : 'border-white/10 bg-white/[0.02] text-[#d8d0c3] hover:border-white/25'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2.5 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                03 · Silhouette Mood
              </p>
              <div className="grid grid-cols-3 gap-2">
                {MOODS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMood(item.id)}
                    className={`rounded-xl border px-2.5 py-2 text-[11px] transition ${
                      mood === item.id
                        ? 'border-[#c9a96e] bg-[#c9a96e] font-semibold text-[#08080a]'
                        : 'border-white/10 bg-white/[0.02] text-[#d8d0c3] hover:border-white/25'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live AI Ensemble Dossier */}
          <motion.div
            key={`${occasion}-${lighting}-${mood}`}
            initial={{ opacity: 0.4, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="luxury-glass flex flex-col justify-between rounded-2xl p-6 md:p-8 lg:col-span-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <span
                    className="h-12 w-12 rounded-full border border-white/30 shadow-lg"
                    style={{ backgroundColor: rec.customHex }}
                  />
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#c9a96e]">
                      Recommended NOVA Ensemble
                    </p>
                    <h2 className="font-editorial text-3xl text-[#f5f0e6]">
                      {garment.name}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-[#c9a96e]/50 bg-[#c9a96e]/10 px-3 py-1 text-[11px] font-medium text-[#e6d3b3]">
                  {rec.confidence}% Style Match
                </span>
              </div>

              <p className="font-editorial mt-5 text-2xl italic text-[#e6d3b3]">
                {rec.headline}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#c6beb2]">
                {rec.rationale}
              </p>

              {/* Complete Accessory & Finishing Notes */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  ['Hardware Finish', rec.accessories.hardware],
                  ['Evening Footwear', rec.accessories.footwear],
                  ['Clutch Pairing', rec.accessories.clutch],
                  ['Scent Profile', rec.accessories.fragrance],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#9e9689]">
                      {label}
                    </p>
                    <p className="mt-1 text-xs text-[#f5f0e6]">{val}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#9e9689]">
                  Hero Piece Valuation
                </p>
                <p className="font-editorial text-2xl text-[#e6d3b3]">
                  ${garment.price.toLocaleString()}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyLook('atelier')}
                  className="flex items-center gap-1.5 rounded-full bg-[#c9a96e] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#08080a] transition hover:bg-[#dfc18c]"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Load in 3D Studio</span>
                </button>
                <button
                  type="button"
                  onClick={() => applyLook('tryon')}
                  className="flex items-center gap-1.5 rounded-full border border-[#c9a96e]/50 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:bg-[#c9a96e]/15"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>Try On</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectGarment(rec.garmentId);
                    selectFabric(rec.garmentId, rec.fabricId);
                    setCustomColor(rec.garmentId, rec.customHex);
                    addToBag();
                  }}
                  className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#d8d0c3] transition hover:border-white/35"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Reserve</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
