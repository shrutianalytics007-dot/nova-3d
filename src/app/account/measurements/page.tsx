'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Plus, Ruler, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { MeasurementProfile } from '@/types/database';

type Unit = 'cm' | 'in';

const CM_PER_IN = 2.54;

function toDisplay(cm: number, unit: Unit): string {
  return unit === 'cm' ? cm.toFixed(1) : (cm / CM_PER_IN).toFixed(1);
}

function toCm(val: string, unit: Unit): number {
  const num = parseFloat(val);
  if (Number.isNaN(num)) return 0;
  return unit === 'cm' ? num : Math.round(num * CM_PER_IN * 10) / 10;
}

export default function MeasurementsPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [profiles, setProfiles] = useState<MeasurementProfile[]>([]);
  const [unit, setUnit] = useState<Unit>('cm');

  const [profileName, setProfileName] = useState('Evening Tailoring');
  const [height, setHeight] = useState('172');
  const [chest, setChest] = useState('90');
  const [waist, setWaist] = useState('70');
  const [hip, setHip] = useState('96');
  const [shoulder, setShoulder] = useState('41');
  const [inseam, setInseam] = useState('78');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth?next=/account/measurements');
        return;
      }
      setUserId(user.id);

      const { data } = await supabase
        .from('measurement_profiles')
        .select('*')
        .eq('user_id', user.id)
        .order('is_default', { ascending: false })
        .order('created_at', { ascending: false });

      if (data) setProfiles(data as MeasurementProfile[]);
    }
    load();
  }, [router]);

  const handleToggleUnit = (nextUnit: Unit) => {
    if (nextUnit === unit) return;
    const convert = (val: string) => {
      const n = parseFloat(val);
      if (Number.isNaN(n)) return val;
      return nextUnit === 'in'
        ? (n / CM_PER_IN).toFixed(1)
        : (n * CM_PER_IN).toFixed(1);
    };
    setHeight(convert(height));
    setChest(convert(chest));
    setWaist(convert(waist));
    setHip(convert(hip));
    setShoulder(convert(shoulder));
    setInseam(convert(inseam));
    setUnit(nextUnit);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setError(null);
    setStatusMsg(null);

    const hCm = toCm(height, unit);
    const cCm = toCm(chest, unit);
    const wCm = toCm(waist, unit);
    const hipCm = toCm(hip, unit);
    const sCm = toCm(shoulder, unit);
    const iCm = toCm(inseam, unit);

    if (
      !profileName.trim() ||
      hCm < 120 ||
      hCm > 230 ||
      cCm < 60 ||
      cCm > 160 ||
      wCm < 45 ||
      wCm > 150 ||
      hipCm < 65 ||
      hipCm > 165 ||
      sCm < 30 ||
      sCm > 65
    ) {
      setError(
        'Please enter valid anatomical bounds (Height 120–230 cm, Chest 60–160 cm, Waist 45–150 cm, Hip 65–165 cm, Shoulder 30–65 cm).',
      );
      return;
    }

    const supabase = createClient();

    if (isDefault) {
      await supabase
        .from('measurement_profiles')
        .update({ is_default: false })
        .eq('user_id', userId);
    }

    const { data: inserted, error: insErr } = await supabase
      .from('measurement_profiles')
      .insert({
        user_id: userId,
        profile_name: profileName.trim(),
        height_cm: hCm,
        chest_cm: cCm,
        waist_cm: wCm,
        hip_cm: hipCm,
        shoulder_cm: sCm,
        inseam_cm: iCm,
        notes: notes.trim(),
        is_default: isDefault || profiles.length === 0,
      })
      .select('*')
      .single();

    if (insErr) {
      setError(insErr.message);
      return;
    }

    const created = inserted as MeasurementProfile;
    setProfiles((prev) =>
      [created, ...prev.map((p) => (created.is_default ? { ...p, is_default: false } : p))],
    );
    setStatusMsg(`Saved measurement profile "${created.profile_name}".`);
    setNotes('');
  };

  const handleSetDefault = async (id: string) => {
    if (!userId) return;
    const supabase = createClient();
    await supabase
      .from('measurement_profiles')
      .update({ is_default: false })
      .eq('user_id', userId);
    await supabase
      .from('measurement_profiles')
      .update({ is_default: true })
      .eq('id', id);

    setProfiles((prev) =>
      prev.map((p) => ({ ...p, is_default: p.id === id })),
    );
    setStatusMsg('Default bespoke measurement profile updated.');
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from('measurement_profiles').delete().eq('id', id);
    setProfiles((prev) => prev.filter((p) => p.id !== id));
  };

  return (
    <main className="min-h-screen bg-[#060709] px-4 py-10 text-[#f4f0e8] md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/account"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689] hover:text-[#c9a96e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Account</span>
          </Link>

          <div className="flex rounded-full border border-white/15 bg-black/40 p-0.5 font-mono text-[10px]">
            {(['cm', 'in'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => handleToggleUnit(u)}
                className={`rounded-full px-3 py-1 uppercase transition ${
                  unit === u
                    ? 'bg-[#c9a96e] font-semibold text-[#060709]'
                    : 'text-[#9e9689]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
            PROTECTED ROUTE // BESPOKE MEASUREMENTS
          </p>
          <h1 className="font-serif mt-1 text-4xl text-[#f4f0e8]">
            Measurement Profiles
          </h1>
          <p className="mt-1 text-xs text-[#9e9689]">
            Save multiple named tailoring profiles. Your selected profile is
            immutably snapshotted into order items at checkout.
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 font-mono text-xs text-rose-200">
            {error}
          </p>
        )}
        {statusMsg && (
          <p className="rounded-xl border border-[#c9a96e]/35 bg-[#c9a96e]/10 px-4 py-2.5 font-mono text-xs text-[#e8dfd0]">
            {statusMsg}
          </p>
        )}

        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-white/10 bg-[#0a0b10] p-6 text-xs"
        >
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
            <Plus className="h-3.5 w-3.5" />
            <span>Create Named Measurement Profile ({unit.toUpperCase()})</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase text-[#9e9689]">
                Profile Name *
              </span>
              <input
                type="text"
                required
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </label>
            <label className="flex items-center gap-2 pt-5 font-mono text-[11px] text-[#d8d0c3]">
              <input
                type="checkbox"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="accent-[#c9a96e]"
              />
              Set as default checkout profile
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {(
              [
                ['Height', height, setHeight],
                ['Chest / Bust', chest, setChest],
                ['Natural Waist', waist, setWaist],
                ['Hip', hip, setHip],
                ['Shoulder', shoulder, setShoulder],
                ['Inseam', inseam, setInseam],
              ] as const
            ).map(([label, value, setter]) => (
              <label key={label} className="block">
                <span className="mb-1 block font-mono text-[10px] uppercase text-[#9e9689]">
                  {label} ({unit})
                </span>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={value}
                  onChange={(e) => setter(e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
                />
              </label>
            ))}
          </div>

          <input
            type="text"
            placeholder="Tailoring posture / heel height notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
          />

          <button
            type="submit"
            className="rounded-full bg-[#c9a96e] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#060709]"
          >
            Save Measurement Profile
          </button>
        </form>

        {/* Saved Profiles List */}
        <div className="grid gap-3 sm:grid-cols-2">
          {profiles.map((mp) => (
            <div
              key={mp.id}
              className={`rounded-2xl border p-5 text-xs ${
                mp.is_default
                  ? 'border-[#c9a96e]/60 bg-[#c9a96e]/[0.06]'
                  : 'border-white/10 bg-[#0a0b10]'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="flex items-center gap-1.5 font-serif text-xl text-[#f4f0e8]">
                    <Ruler className="h-4 w-4 text-[#c9a96e]" />
                    {mp.profile_name}
                  </p>
                  {mp.is_default && (
                    <span className="mt-1 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Default Profile
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(mp.id)}
                  className="p-1.5 text-[#9e9689] hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 font-mono text-[10px] text-[#b4a792]">
                <span>H: {toDisplay(mp.height_cm, unit)} {unit}</span>
                <span>C: {toDisplay(mp.chest_cm, unit)} {unit}</span>
                <span>W: {toDisplay(mp.waist_cm, unit)} {unit}</span>
                <span>Hip: {toDisplay(mp.hip_cm, unit)} {unit}</span>
                <span>Sh: {toDisplay(mp.shoulder_cm, unit)} {unit}</span>
                <span>In: {toDisplay(mp.inseam_cm, unit)} {unit}</span>
              </div>

              {!mp.is_default && (
                <button
                  type="button"
                  onClick={() => handleSetDefault(mp.id)}
                  className="mt-4 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] hover:border-[#c9a96e]"
                >
                  Make Default
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
