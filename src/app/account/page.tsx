'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, LogOut, MapPin, Plus, Trash2, User } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Address, Profile } from '@/types/database';

export default function AccountPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string>('');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New Address Form
  const [label, setLabel] = useState('Primary Residence');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('France');

  useEffect(() => {
    async function loadAccount() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push('/auth?next=/account');
        return;
      }

      setUserId(user.id);
      setEmail(user.email ?? '');

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (prof) {
        setProfile(prof as Profile);
        setFullName(prof.full_name ?? '');
        setPhone(prof.phone ?? '');
      }

      const { data: addrs } = await supabase
        .from('addresses')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (addrs) setAddresses(addrs as Address[]);
    }
    loadAccount();
  }, [router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName.trim(), phone: phone.trim() })
      .eq('id', userId);

    setStatusMsg(error ? error.message : 'Profile telemetry saved.');
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    const supabase = createClient();

    const { data: inserted, error } = await supabase
      .from('addresses')
      .insert({
        user_id: userId,
        label: label.trim(),
        recipient_name: fullName.trim() || email,
        line1: line1.trim(),
        city: city.trim(),
        state: stateRegion.trim(),
        postal_code: postalCode.trim(),
        country: country.trim(),
        is_default: addresses.length === 0,
      })
      .select('*')
      .single();

    if (error) {
      setStatusMsg(error.message);
      return;
    }

    const newAddr = inserted as Address;
    setAddresses((prev) => [newAddr, ...prev]);

    if (newAddr.is_default) {
      await supabase
        .from('profiles')
        .update({ default_address_id: newAddr.id })
        .eq('id', userId);
    }

    setLine1('');
    setCity('');
    setStateRegion('');
    setPostalCode('');
    setStatusMsg('Shipping address added.');
  };

  const handleDeleteAddress = async (id: string) => {
    const supabase = createClient();
    await supabase.from('addresses').delete().eq('id', id);
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  };

  return (
    <main className="min-h-screen bg-[#060709] px-4 py-10 text-[#f4f0e8] md:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689] hover:text-[#c9a96e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to 3D Orbit</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              href="/account/measurements"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c9a96e]/50 px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#e8dfd0] hover:bg-[#c9a96e]/15"
            >
              <span>Measurement Profiles</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#d8d0c3] hover:border-rose-400/50 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#c9a96e]">
            PROTECTED ROUTE // CLIENT PROFILE
          </p>
          <h1 className="font-serif mt-1 text-4xl text-[#f4f0e8]">
            Account &amp; Dispatch Addresses
          </h1>
          <p className="font-mono mt-1 text-xs text-[#9e9689]">{email}</p>
        </div>

        {statusMsg && (
          <p className="rounded-xl border border-[#c9a96e]/35 bg-[#c9a96e]/10 px-4 py-2.5 font-mono text-xs text-[#e8dfd0]">
            {statusMsg}
          </p>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-white/10 bg-[#0a0b10] p-6"
          >
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
              <User className="h-3.5 w-3.5" />
              <span>Identity Record</span>
            </div>

            <label className="block text-xs">
              <span className="mb-1 block font-mono text-[10px] uppercase text-[#9e9689]">
                Full Name
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </label>

            <label className="block text-xs">
              <span className="mb-1 block font-mono text-[10px] uppercase text-[#9e9689]">
                Phone
              </span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </label>

            <p className="font-mono text-[10px] text-[#9e9689]">
              Default Address ID: {profile?.default_address_id ?? 'None assigned'}
            </p>

            <button
              type="submit"
              className="w-full rounded-full bg-[#c9a96e] py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#060709]"
            >
              Save Profile
            </button>
          </form>

          {/* Add Address Form */}
          <form
            onSubmit={handleAddAddress}
            className="space-y-3 rounded-2xl border border-white/10 bg-[#0a0b10] p-6 text-xs"
          >
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#c9a96e]">
              <Plus className="h-3.5 w-3.5" />
              <span>Register Shipping Address</span>
            </div>

            <input
              type="text"
              placeholder="Label (e.g. Paris Residence)"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
            />
            <input
              type="text"
              required
              placeholder="Street Line 1 *"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="City *"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
              <input
                type="text"
                placeholder="State / Region"
                value={stateRegion}
                onChange={(e) => setStateRegion(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Postal Code *"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
              <input
                type="text"
                required
                placeholder="Country *"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-full border border-[#c9a96e] py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[#e8dfd0] hover:bg-[#c9a96e]/15"
            >
              Add Address
            </button>
          </form>
        </div>

        {/* Saved Addresses */}
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689]">
            Saved Addresses ({addresses.length})
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="flex items-start justify-between rounded-xl border border-white/10 bg-[#0a0b10] p-4 text-xs"
              >
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#c9a96e]">
                    <MapPin className="h-3 w-3" />
                    {addr.label}
                  </p>
                  <p className="text-[#f4f0e8]">{addr.line1}</p>
                  <p className="text-[#9e9689]">
                    {addr.city}, {addr.state} {addr.postal_code} · {addr.country}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteAddress(addr.id)}
                  className="p-1.5 text-[#9e9689] hover:text-rose-300"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
