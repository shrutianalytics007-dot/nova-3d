'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Lock, UserPlus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/';

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const supabase = createClient();

      if (mode === 'signup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (signUpErr) throw signUpErr;

        if (data.session) {
          router.push(nextPath);
          router.refresh();
        } else {
          setMessage(
            'Account created. Check your inbox to verify your email, then sign in.',
          );
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInErr) throw signInErr;
        router.push(nextPath);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#060709] px-4 py-12 text-[#f4f0e8]">
      <div className="w-full max-w-md rounded-2xl border border-[#c9a96e]/25 bg-[#0a0b10] p-7 shadow-2xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#9e9689] hover:text-[#c9a96e]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Orbit</span>
        </Link>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.28em] text-[#c9a96e]">
          NOVA // CLIENT AUTHENTICATION
        </p>
        <h1 className="font-serif mt-1 text-3xl text-[#f4f0e8]">
          {mode === 'login' ? 'Sign In to Terminal' : 'Create Client Dossier'}
        </h1>

        {/* Mode Toggle */}
        <div className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-black/40 p-1 font-mono text-[10px] uppercase tracking-wider">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`rounded-full py-2 transition ${
              mode === 'login'
                ? 'bg-[#c9a96e] font-semibold text-[#060709]'
                : 'text-[#9e9689]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`rounded-full py-2 transition ${
              mode === 'signup'
                ? 'bg-[#c9a96e] font-semibold text-[#060709]'
                : 'text-[#9e9689]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5 text-xs">
          {mode === 'signup' && (
            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#9e9689]">
                Full Name
              </span>
              <input
                type="text"
                required
                placeholder="Elena Vance"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2.5 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
              />
            </label>
          )}

          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#9e9689]">
              Email Address
            </span>
            <input
              type="email"
              required
              placeholder="client@nova.atelier"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2.5 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-[#9e9689]">
              Password
            </span>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2.5 text-[#f4f0e8] outline-none focus:border-[#c9a96e]"
            />
          </label>

          {error && <p className="font-mono text-[11px] text-rose-300">{error}</p>}
          {message && (
            <p className="font-mono text-[11px] text-emerald-300">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#c9a96e] py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#060709] transition hover:bg-[#dec28c] disabled:opacity-50"
          >
            {mode === 'login' ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            <span>
              {loading
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Authenticate Session'
                  : 'Register Account'}
            </span>
          </button>
        </form>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#060709] font-mono text-xs text-[#9e9689]">
          LOADING TERMINAL AUTH...
        </main>
      }
    >
      <AuthFormInner />
    </Suspense>
  );
}
