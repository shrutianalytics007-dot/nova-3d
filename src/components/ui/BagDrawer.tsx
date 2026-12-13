import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import { COLLECTION } from '../../data/collection';
import { useStore } from '../../store/useStore';

export function BagDrawer() {
  const bagOpen = useStore((s) => s.bagOpen);
  const setBagOpen = useStore((s) => s.setBagOpen);
  const bag = useStore((s) => s.bag);
  const removeFromBag = useStore((s) => s.removeFromBag);

  const [appointmentBooked, setAppointmentBooked] = useState(false);

  const detailedItems = bag.map((line) => {
    const garment = COLLECTION.find((g) => g.id === line.garmentId) ?? COLLECTION[0];
    const fabric =
      garment.fabrics.find((f) => f.id === line.fabricId) ?? garment.fabrics[0];
    return { ...line, garment, fabric };
  });

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.garment.price * item.quantity,
    0,
  );

  return (
    <AnimatePresence>
      {bagOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="luxury-glass fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
                  Private Client Selection
                </p>
                <h2 className="font-editorial text-2xl text-[#f5f0e6]">
                  Atelier Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] hover:border-[#c9a96e]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-5">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-editorial text-xl text-[#d8d0c3]">
                    Your Atelier selection is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#9e9689]">
                    Select a luxury evening piece, customize its textile, and reserve
                    it for bespoke tailoring or immediate dispatch.
                  </p>
                </div>
              ) : (
                detailedItems.map((item, index) => (
                  <div
                    key={`${item.garmentId}-${item.fabricId}-${item.size}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-full border border-white/25"
                        style={{ backgroundColor: item.fabric.swatchHex }}
                      />
                      <div>
                        <p className="font-editorial text-lg leading-tight text-[#f5f0e6]">
                          {item.garment.name}
                        </p>
                        <p className="text-[11px] text-[#b4a792]">
                          {item.fabric.name} · Size {item.size} · Qty {item.quantity}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#e6d3b3]">
                          ${(item.garment.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromBag(index)}
                      aria-label="Remove item"
                      className="rounded-lg p-2 text-[#9e9689] transition hover:bg-white/5 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {detailedItems.length > 0 && (
              <div className="border-t border-white/10 pt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#b4a792]">Estimated Atelier Total</span>
                  <span className="font-editorial text-2xl text-[#e6d3b3]">
                    ${subtotal.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#8d8578]">
                  Includes complimentary garment bag &amp; private tailoring fitting.
                </p>

                {appointmentBooked ? (
                  <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      Reservation dossier prepared. Our Paris concierge will confirm
                      measurements &amp; dispatch.
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAppointmentBooked(true)}
                    className="mt-4 w-full rounded-full bg-[#c9a96e] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#08080a] transition hover:bg-[#dfc18c]"
                  >
                    Proceed to Private Checkout
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
