import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Trash2,
  Truck,
  Video,
  X,
} from 'lucide-react';
import { COLLECTION } from '../../data/collection';
import {
  useStore,
  type PrivateCheckoutOption,
} from '../../store/useStore';

interface BagDrawerProps {
  cartOpen?: boolean;
  closeCart?: () => void;
}

const CHECKOUT_OPTIONS: {
  id: PrivateCheckoutOption;
  title: string;
  subtitle: string;
  icon: typeof ShieldCheck;
}[] = [
  {
    id: 'salon',
    title: 'Private Salon Fitting',
    subtitle: 'In-person champagne fitting at our flagship atelier',
    icon: Sparkles,
  },
  {
    id: 'courier',
    title: 'Insured White-Glove Courier',
    subtitle: 'Climate-sealed garment trunk · 48h priority dispatch',
    icon: Truck,
  },
  {
    id: 'virtual',
    title: 'Virtual Concierge Review',
    subtitle: '1-on-1 master tailor video sign-off before shipping',
    icon: Video,
  },
];

export function BagDrawer({ cartOpen, closeCart }: BagDrawerProps) {
  const storeBagOpen = useStore((s) => s.bagOpen);
  const storeCloseCart = useStore((s) => s.closeCart);
  const bag = useStore((s) => s.bag);
  const updateBagQuantity = useStore((s) => s.updateBagQuantity);
  const removeFromBag = useStore((s) => s.removeFromBag);
  const clearBag = useStore((s) => s.clearBag);
  const measurements = useStore((s) => s.bespokeMeasurements);
  const updateMeasurements = useStore((s) => s.updateBespokeMeasurements);
  const checkoutOption = useStore((s) => s.checkoutOption);
  const setCheckoutOption = useStore((s) => s.setCheckoutOption);

  const isOpen = cartOpen ?? storeBagOpen;
  const handleClose = closeCart ?? storeCloseCart;

  const hasBespokeItem = bag.some((item) => item.size === 'Bespoke');
  const [showMeasurements, setShowMeasurements] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [dossierCode, setDossierCode] = useState<string | null>(null);

  useEffect(() => {
    if (hasBespokeItem) {
      setShowMeasurements(true);
    }
  }, [hasBespokeItem]);

  // Close drawer cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  const detailedItems = bag.map((line) => {
    if (line.garmentId === 'custom-glb') {
      return {
        ...line,
        displayName: line.customModelName ?? 'Custom .GLB Piece',
        fabricName: line.customColorHex ? 'Custom Tinted Mesh' : 'Original GLB Finish',
        swatchHex: line.customColorHex ?? '#c9a96e',
        unitPrice: 3800,
      };
    }

    const garment = COLLECTION.find((g) => g.id === line.garmentId) ?? COLLECTION[0];
    const fabric =
      garment.fabrics.find((f) => f.id === line.fabricId) ?? garment.fabrics[0];

    return {
      ...line,
      displayName: garment.name,
      fabricName: line.customColorHex
        ? `${fabric.name} · ${line.customColorHex.toUpperCase()}`
        : fabric.name,
      swatchHex: line.customColorHex ?? fabric.swatchHex,
      unitPrice: garment.price,
    };
  });

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0,
  );

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!measurements.clientName.trim() || !measurements.clientEmail.trim()) {
      setValidationError('Please enter your name and private email for the NOVA dossier.');
      setShowMeasurements(true);
      return;
    }
    setValidationError(null);
    const code = `NOVA-${Math.floor(1000 + Math.random() * 9000)}`;
    setDossierCode(code);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            aria-label="Close bag backdrop"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="NOVA Atelier Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="luxury-glass fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col p-6 shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
                  NOVA Private Client Selection
                </p>
                <h2 className="font-editorial text-2xl text-[#f5f0e6]">
                  Atelier Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close bag drawer"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] transition hover:border-[#c9a96e] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-4 overflow-y-auto py-5 pr-1">
              {detailedItems.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-editorial text-xl text-[#d8d0c3]">
                    Your NOVA selection is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-[#9e9689]">
                    Select an evening silhouette, customize its colour &amp; textile,
                    and reserve it for bespoke tailoring or private dispatch.
                  </p>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-5 rounded-full border border-[#c9a96e]/50 px-5 py-2 text-[11px] uppercase tracking-[0.16em] text-[#e6d3b3] transition hover:bg-[#c9a96e]/15"
                  >
                    Return to NOVA Atelier
                  </button>
                </div>
              ) : (
                <>
                  {/* Line Items */}
                  <div className="space-y-2.5">
                    {detailedItems.map((item, index) => (
                      <div
                        key={`${item.garmentId}-${item.fabricId}-${item.size}-${item.customColorHex ?? ''}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="h-9 w-9 shrink-0 rounded-full border border-white/25"
                            style={{ backgroundColor: item.swatchHex }}
                          />
                          <div>
                            <p className="font-editorial text-lg leading-tight text-[#f5f0e6]">
                              {item.displayName}
                            </p>
                            <p className="text-[11px] text-[#b4a792]">
                              {item.fabricName} · Cut {item.size}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2">
                              <div className="flex items-center rounded-full border border-white/15 bg-black/30">
                                <button
                                  type="button"
                                  onClick={() => updateBagQuantity(index, -1)}
                                  aria-label="Decrease quantity"
                                  className="p-1 text-[#d8d0c3] hover:text-white"
                                >
                                  <Minus className="h-3 w-3" />
                                </button>
                                <span className="px-2 text-[11px] font-medium text-[#f5f0e6]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateBagQuantity(index, 1)}
                                  aria-label="Increase quantity"
                                  className="p-1 text-[#d8d0c3] hover:text-white"
                                >
                                  <Plus className="h-3 w-3" />
                                </button>
                              </div>
                              <span className="text-xs font-medium text-[#e6d3b3]">
                                ${(item.unitPrice * item.quantity).toLocaleString()}
                              </span>
                            </div>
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
                    ))}
                  </div>

                  {/* Bespoke Measurement Form */}
                  <div className="rounded-xl border border-[#c9a96e]/25 bg-white/[0.02]">
                    <button
                      type="button"
                      onClick={() => setShowMeasurements((v) => !v)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <Ruler className="h-3.5 w-3.5 text-[#c9a96e]" />
                        <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#e6d3b3]">
                          Bespoke Client &amp; Measurements
                        </span>
                      </div>
                      {showMeasurements ? (
                        <ChevronUp className="h-4 w-4 text-[#b4a792]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#b4a792]" />
                      )}
                    </button>

                    {showMeasurements && (
                      <div className="space-y-3 border-t border-white/10 px-4 py-3.5 text-xs">
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                          <label className="block">
                            <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                              Client Name *
                            </span>
                            <input
                              type="text"
                              placeholder="Elena Vance"
                              value={measurements.clientName}
                              onChange={(e) =>
                                updateMeasurements({ clientName: e.target.value })
                              }
                              className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-[#f5f0e6] placeholder:text-white/25 outline-none focus:border-[#c9a96e]"
                            />
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                              Private Email *
                            </span>
                            <input
                              type="email"
                              placeholder="client@nova.atelier"
                              value={measurements.clientEmail}
                              onChange={(e) =>
                                updateMeasurements({ clientEmail: e.target.value })
                              }
                              className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-[#f5f0e6] placeholder:text-white/25 outline-none focus:border-[#c9a96e]"
                            />
                          </label>
                        </div>

                        <label className="block">
                          <span className="mb-1 flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#9e9689]">
                            <Calendar className="h-3 w-3 text-[#c9a96e]" />
                            Gala / Event Date (Optional)
                          </span>
                          <input
                            type="date"
                            value={measurements.eventDate}
                            onChange={(e) =>
                              updateMeasurements({ eventDate: e.target.value })
                            }
                            className="w-full rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                          />
                        </label>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {(
                            [
                              ['heightCm', 'Height (cm)'],
                              ['chestCm', 'Chest (cm)'],
                              ['waistCm', 'Waist (cm)'],
                              ['shoulderCm', 'Shoulder'],
                            ] as const
                          ).map(([field, label]) => (
                            <label key={field} className="block">
                              <span className="mb-1 block text-[9px] uppercase tracking-wider text-[#9e9689]">
                                {label}
                              </span>
                              <input
                                type="number"
                                value={measurements[field]}
                                onChange={(e) =>
                                  updateMeasurements({ [field]: e.target.value })
                                }
                                className="w-full rounded-lg border border-white/15 bg-black/40 px-2 py-1.5 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                              />
                            </label>
                          ))}
                        </div>

                        <label className="block">
                          <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                            Tailoring &amp; Hem Notes
                          </span>
                          <textarea
                            rows={2}
                            placeholder="Heel height, sleeve preference, or lapel note..."
                            value={measurements.notes}
                            onChange={(e) =>
                              updateMeasurements({ notes: e.target.value })
                            }
                            className="w-full resize-none rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-xs text-[#f5f0e6] placeholder:text-white/25 outline-none focus:border-[#c9a96e]"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {/* Private Checkout Options */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#c9a96e]">
                      Private Checkout Method
                    </p>
                    {CHECKOUT_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = checkoutOption === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setCheckoutOption(opt.id)}
                          className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                            active
                              ? 'border-[#c9a96e] bg-[#c9a96e]/12'
                              : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                          }`}
                        >
                          <Icon
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              active ? 'text-[#e6d3b3]' : 'text-[#9e9689]'
                            }`}
                          />
                          <div>
                            <p className="text-xs font-medium text-[#f5f0e6]">
                              {opt.title}
                            </p>
                            <p className="text-[11px] text-[#9e9689]">
                              {opt.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Footer & Checkout Action */}
            {detailedItems.length > 0 && (
              <form
                onSubmit={handleCheckoutSubmit}
                className="border-t border-white/10 pt-4"
              >
                <div className="mb-2 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      clearBag();
                      setDossierCode(null);
                      setValidationError(null);
                    }}
                    className="text-[#9e9689] underline-offset-4 hover:text-rose-300 hover:underline"
                  >
                    Clear Bag
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="text-[#b4a792] underline-offset-4 hover:text-[#e6d3b3] hover:underline"
                  >
                    Continue Exploring
                  </button>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#b4a792]">Estimated NOVA Total</span>
                  <span className="font-editorial text-2xl text-[#e6d3b3]">
                    ${subtotal.toLocaleString()}
                  </span>
                </div>

                {validationError && (
                  <p className="mt-2 text-[11px] text-rose-300">{validationError}</p>
                )}

                {dossierCode ? (
                  <div className="mt-3 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-100">
                    <div className="flex items-center gap-2 font-medium text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Dossier {dossierCode} Reserved</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-emerald-100/85">
                      Prepared for {measurements.clientName} ({measurements.heightCm}cm /{' '}
                      {measurements.chestCm}cm / {measurements.waistCm}cm) via{' '}
                      {CHECKOUT_OPTIONS.find((o) => o.id === checkoutOption)?.title}.
                    </p>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#08080a] transition hover:bg-[#dfc18c]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Confirm Private Checkout</span>
                  </button>
                )}
              </form>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
