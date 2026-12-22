import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, MapPin, Sparkles, UserCheck, X } from 'lucide-react';
import { COLLECTION } from '../../data/collection';
import { VIP_SALONS } from '../../data/atelierData';
import { useStore, type VipBookingRecord } from '../../store/useStore';

const EXPERIENCES = [
  'Champagne Evening Fitting',
  'Bespoke Pattern Drafting',
  'Red-Carpet Express Styling',
];

const HOSPITALITIES = [
  'Vintage Rosé Champagne',
  'Single-Estate Jasmine Tea',
  'Espresso & Sparkling Water',
];

export function VipSalonModal() {
  const open = useStore((s) => s.salonModalOpen);
  const closeModal = useStore((s) => s.closeSalonModal);
  const selectedGarmentId = useStore((s) => s.selectedGarmentId);
  const addSalonBooking = useStore((s) => s.addSalonBooking);

  const garment = useMemo(
    () => COLLECTION.find((g) => g.id === selectedGarmentId) ?? COLLECTION[0],
    [selectedGarmentId],
  );

  const [salonId, setSalonId] = useState(VIP_SALONS[0].id);
  const [experience, setExperience] = useState(EXPERIENCES[0]);
  const [date, setDate] = useState('2026-12-28');
  const [slot, setSlot] = useState(VIP_SALONS[0].slots[2]);
  const [guests, setGuests] = useState(1);
  const [hospitality, setHospitality] = useState(HOSPITALITIES[0]);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<VipBookingRecord | null>(null);

  const activeSalon =
    VIP_SALONS.find((s) => s.id === salonId) ?? VIP_SALONS[0];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, closeModal]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientEmail.trim() || !date) {
      setError('Please enter your name, email, and preferred date.');
      return;
    }
    setError(null);
    const record: VipBookingRecord = {
      id: `NOVA-VIP-${Math.floor(1000 + Math.random() * 9000)}`,
      salonCity: activeSalon.city,
      experience,
      date,
      slot,
      clientName,
      clientEmail,
      guests,
      hospitality,
      garmentName: garment.name,
    };
    addSalonBooking(record);
    setConfirmed(record);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="NOVA VIP Salon Booking"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="luxury-glass pointer-events-auto flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
                    NOVA Private Concierge
                  </p>
                  <h2 className="font-editorial text-2xl text-[#f5f0e6]">
                    VIP Salon Appointment
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Close VIP salon booking"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#d8d0c3] transition hover:border-[#c9a96e]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {confirmed ? (
                  <div className="space-y-4 py-4 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                    <p className="text-[10px] uppercase tracking-[0.24em] text-[#c9a96e]">
                      Invitation Pass Confirmed · {confirmed.id}
                    </p>
                    <h3 className="font-editorial text-3xl text-[#f5f0e6]">
                      We Await You, {confirmed.clientName}
                    </h3>
                    <div className="mx-auto max-w-md space-y-2 rounded-2xl border border-[#c9a96e]/30 bg-white/[0.03] p-5 text-left text-xs text-[#d8d0c3]">
                      <p>
                        <strong className="text-[#e6d3b3]">Salon:</strong> {confirmed.salonCity}
                      </p>
                      <p>
                        <strong className="text-[#e6d3b3]">Experience:</strong> {confirmed.experience}
                      </p>
                      <p>
                        <strong className="text-[#e6d3b3]">Date &amp; Time:</strong> {confirmed.date} at{' '}
                        {confirmed.slot}
                      </p>
                      <p>
                        <strong className="text-[#e6d3b3]">Reserved Look:</strong> {confirmed.garmentName}
                      </p>
                      <p>
                        <strong className="text-[#e6d3b3]">Suite Hospitality:</strong> {confirmed.hospitality} ({confirmed.guests} guest{confirmed.guests > 1 ? 's' : ''})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmed(null);
                        closeModal();
                      }}
                      className="rounded-full bg-[#c9a96e] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#08080a] hover:bg-[#dfc18c]"
                    >
                      Return to NOVA Atelier
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleBook} className="space-y-5">
                    {/* Flagship Selector */}
                    <div>
                      <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                        01 · Select Flagship Salon
                      </p>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {VIP_SALONS.map((salon) => {
                          const active = salon.id === salonId;
                          return (
                            <button
                              key={salon.id}
                              type="button"
                              onClick={() => {
                                setSalonId(salon.id);
                                setSlot(salon.slots[0]);
                              }}
                              className={`rounded-xl border p-3.5 text-left transition ${
                                active
                                  ? 'border-[#c9a96e] bg-[#c9a96e]/12'
                                  : 'border-white/10 bg-white/[0.02] hover:border-white/25'
                              }`}
                            >
                              <p className="flex items-center gap-1.5 text-xs font-medium text-[#f5f0e6]">
                                <MapPin className="h-3.5 w-3.5 text-[#c9a96e]" />
                                {salon.city}
                              </p>
                              <p className="mt-1 text-[11px] text-[#9e9689]">
                                {salon.address}
                              </p>
                              <p className="mt-1.5 flex items-center gap-1 text-[10px] text-[#e6d3b3]">
                                <UserCheck className="h-3 w-3" />
                                {salon.tailor}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Experience & Date/Slot */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                          02 · Consultation Format
                        </p>
                        <div className="space-y-1.5">
                          {EXPERIENCES.map((exp) => (
                            <button
                              key={exp}
                              type="button"
                              onClick={() => setExperience(exp)}
                              className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                                experience === exp
                                  ? 'border-[#c9a96e] bg-[#c9a96e]/15 text-[#f5f0e6]'
                                  : 'border-white/10 bg-white/[0.02] text-[#b4a792]'
                              }`}
                            >
                              <Sparkles className="h-3 w-3 shrink-0 text-[#c9a96e]" />
                              {exp}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
                          03 · Date &amp; Private Slot
                        </p>
                        <label className="mb-2.5 flex items-center gap-2 rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs">
                          <Calendar className="h-3.5 w-3.5 text-[#c9a96e]" />
                          <input
                            type="date"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            className="w-full bg-transparent text-[#f5f0e6] outline-none"
                          />
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {activeSalon.slots.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSlot(s)}
                              className={`flex items-center gap-1 rounded-full px-3 py-1 text-[11px] transition ${
                                slot === s
                                  ? 'bg-[#c9a96e] font-semibold text-[#08080a]'
                                  : 'bg-white/5 text-[#d8d0c3] hover:bg-white/10'
                              }`}
                            >
                              <Clock className="h-3 w-3" />
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Client Details */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block text-xs">
                        <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                          Full Name *
                        </span>
                        <input
                          type="text"
                          placeholder="Elena Vance"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                          Private Email *
                        </span>
                        <input
                          type="email"
                          placeholder="elena@client.com"
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                          Suite Hospitality
                        </span>
                        <select
                          value={hospitality}
                          onChange={(e) => setHospitality(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-[#111116] px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                        >
                          {HOSPITALITIES.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-xs">
                        <span className="mb-1 block text-[10px] uppercase tracking-wider text-[#9e9689]">
                          Accompanying Guests
                        </span>
                        <select
                          value={guests}
                          onChange={(e) => setGuests(parseInt(e.target.value, 10))}
                          className="w-full rounded-lg border border-white/15 bg-[#111116] px-3 py-2 text-xs text-[#f5f0e6] outline-none focus:border-[#c9a96e]"
                        >
                          {[1, 2, 3, 4].map((n) => (
                            <option key={n} value={n}>
                              {n} {n === 1 ? 'Client Only' : 'Guests'}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {error && <p className="text-xs text-rose-300">{error}</p>}

                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      <span className="text-[11px] text-[#b4a792]">
                        Preparing piece: <strong className="text-[#e6d3b3]">{garment.name}</strong>
                      </span>
                      <button
                        type="submit"
                        className="rounded-full bg-[#c9a96e] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#08080a] transition hover:bg-[#dfc18c]"
                      >
                        Request VIP Suite
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
