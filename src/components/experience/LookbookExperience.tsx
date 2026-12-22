import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Camera, Compass, MapPin, ShoppingBag, Sparkles } from 'lucide-react';
import { COLLECTION } from '../../data/collection';
import { LOOKBOOK_CHAPTERS } from '../../data/atelierData';
import { useStore } from '../../store/useStore';

export function LookbookExperience() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  const selectGarment = useStore((s) => s.selectGarment);
  const selectFabric = useStore((s) => s.selectFabric);
  const setMode = useStore((s) => s.setMode);
  const addToBag = useStore((s) => s.addToBag);

  return (
    <div
      ref={scrollRef}
      className="relative h-full w-full overflow-y-auto scroll-smooth bg-[#08080a] pt-24 pb-24"
    >
      {/* Top Scroll Progress Gold Thread */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 z-40 h-[2px] origin-left bg-gradient-to-r from-[#c9a96e] via-[#f2dfb8] to-[#c9a96e]"
      />

      {/* Editorial Opening Hero */}
      <section className="mx-auto flex min-h-[72vh] max-w-5xl flex-col items-center justify-center px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-[11px] uppercase tracking-[0.34em] text-[#c9a96e]"
        >
          NOVA · Winter Evening 2026
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-editorial mt-4 text-5xl leading-[1.06] text-[#f5f0e6] md:text-7xl"
        >
          Nocturne &amp; Liquid Light
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-5 max-w-xl text-sm leading-relaxed text-[#b4a792]"
        >
          Four sculptural evening silhouettes engineered for grand staircases,
          velvet opera boxes, and late-night flash photography. Scroll through each
          chapter and jump directly into 3D or Live Try-On.
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="mt-10 flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-[#9e9689]"
        >
          <span className="h-6 w-[1px] bg-gradient-to-b from-[#c9a96e] to-transparent" />
          <span>Scroll Chapters I – IV</span>
        </motion.div>
      </section>

      {/* Scrollytelling Chapters */}
      <div className="mx-auto max-w-6xl space-y-24 px-5 md:px-8">
        {LOOKBOOK_CHAPTERS.map((chapter, idx) => {
          const garment =
            COLLECTION.find((g) => g.id === chapter.garmentId) ?? COLLECTION[0];
          const heroFabric =
            garment.fabrics.find((f) => f.id === chapter.fabricId) ?? garment.fabrics[0];
          const isEven = idx % 2 === 1;

          return (
            <motion.article
              key={chapter.id}
              initial={{ opacity: 0, y: 42 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="luxury-glass relative overflow-hidden rounded-3xl p-6 md:p-10"
            >
              {/* Ambient Chapter Glow */}
              <div
                className="pointer-events-none absolute -top-28 -right-28 h-72 w-72 rounded-full opacity-20 blur-3xl"
                style={{ backgroundColor: chapter.accentHex }}
              />

              <div
                className={`grid items-center gap-8 lg:grid-cols-12 ${
                  isEven ? 'lg:direction-rtl' : ''
                }`}
              >
                {/* Visual Monolith / Silhouette Plate */}
                <div
                  className={`relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_top,_rgba(201,169,110,0.14),_#09090d_72%)] p-7 lg:col-span-5 ${
                    isEven ? 'lg:order-2' : ''
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#b4a792]">
                    <span>Chapter {chapter.roman}</span>
                    <span className="flex items-center gap-1 text-[#c9a96e]">
                      <MapPin className="h-3 w-3" />
                      {chapter.location}
                    </span>
                  </div>

                  <div className="my-10 flex flex-col items-center text-center">
                    <span className="font-editorial text-7xl text-[#c9a96e]/25">
                      {chapter.roman}
                    </span>
                    <p className="font-editorial -mt-5 text-2xl italic text-[#f5f0e6]">
                      {chapter.editorialQuote}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/10 pt-4 text-[11px]">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-5 w-5 rounded-full border border-white/30"
                        style={{ backgroundColor: heroFabric.swatchHex }}
                      />
                      <span className="text-[#d8d0c3]">{heroFabric.name}</span>
                    </div>
                    <span className="text-[#9e9689]">{chapter.lightingMood}</span>
                  </div>
                </div>

                {/* Narrative & Interactive Actions */}
                <div className={`lg:col-span-7 ${isEven ? 'lg:order-1' : ''}`}>
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
                    {chapter.subtitle} · ${garment.price.toLocaleString()}
                  </p>
                  <h2 className="font-editorial mt-2 text-4xl text-[#f5f0e6] md:text-5xl">
                    {chapter.title}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#c6beb2]">
                    {chapter.story}
                  </p>

                  {/* Fabric Quick-Pick Pills */}
                  <div className="mt-6">
                    <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-[#9e9689]">
                      Available Chapter Textiles
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {garment.fabrics.map((fab) => (
                        <button
                          key={fab.id}
                          type="button"
                          onClick={() => {
                            selectGarment(garment.id);
                            selectFabric(garment.id, fab.id);
                            setMode('atelier');
                          }}
                          className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[11px] text-[#e6dfd3] transition hover:border-[#c9a96e]"
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-white/25"
                            style={{ backgroundColor: fab.swatchHex }}
                          />
                          <span>{fab.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Craft Bullet Strip */}
                  <div className="mt-5 flex flex-wrap gap-3 text-[11px] text-[#b4a792]">
                    {garment.craftNotes.map((note) => (
                      <span key={note} className="flex items-center gap-1.5">
                        <Sparkles className="h-3 w-3 text-[#c9a96e]" />
                        {note}
                      </span>
                    ))}
                  </div>

                  {/* Chapter CTAs */}
                  <div className="mt-7 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        selectGarment(garment.id);
                        selectFabric(garment.id, heroFabric.id);
                        setMode('atelier');
                      }}
                      className="flex items-center gap-2 rounded-full bg-[#c9a96e] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#08080a] transition hover:bg-[#dfc18c]"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span>Inspect 360° in 3D</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        selectGarment(garment.id);
                        selectFabric(garment.id, heroFabric.id);
                        setMode('tryon');
                      }}
                      className="flex items-center gap-2 rounded-full border border-[#c9a96e]/50 px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#e6d3b3] transition hover:bg-[#c9a96e]/15"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      <span>Live Try-On</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        selectGarment(garment.id);
                        selectFabric(garment.id, heroFabric.id);
                        addToBag();
                      }}
                      className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-[#d8d0c3] transition hover:border-white/35"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Reserve</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
