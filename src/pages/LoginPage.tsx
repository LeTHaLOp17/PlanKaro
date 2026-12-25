import { useState } from 'react';
import { ArrowRight, Clock, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import DayScene from '../components/planner/DayScene';
import { isSupabaseConfigured, signInWithEmail, signUpWithEmail } from '../lib/supabase';

interface LoginPageProps {
  onSignIn: (name: string, email: string) => void;
}

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const cloudReady = isSupabaseConfigured();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim();
    if (!cloudReady) {
      onSignIn(
        name.trim() || cleanEmail.split('@')[0] || 'Friend',
        cleanEmail || 'local@plankaro.app',
      );
      return;
    }

    if (!cleanEmail || password.length < 6) {
      setErrorMsg('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      const res =
        mode === 'signup'
          ? await signUpWithEmail(cleanEmail, password, name)
          : await signInWithEmail(cleanEmail, password);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Authentication failed. Please try again.');
        return;
      }
      if ('needsConfirm' in res && res.needsConfirm) {
        setInfoMsg('Check your email to confirm your account, then sign in.');
        setMode('login');
        return;
      }
      onSignIn(res.name ?? 'Friend', res.email ?? cleanEmail);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#f2f4fa] p-4 dark:bg-[#0b0f1e]">
      <div className="dl-card grid w-full max-w-[980px] overflow-hidden rounded-[28px] lg:grid-cols-2">
        {/* Left illustrated paper-cut sky panel */}
        <div className="relative hidden lg:block">
          <DayScene phase="day" minutes={12 * 60 + 30} className="h-full min-h-[560px] rounded-none">
            <div className="flex h-full flex-col justify-between p-8 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/25 backdrop-blur-md">
                  <Clock className="h-5 w-5" />
                </span>
                <span className="font-serif-display text-2xl">PlanKaro</span>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
                  Your whole day on one calm screen
                </p>
                <h2 className="mt-2 font-serif-display text-[46px] leading-[1.02] text-white">
                  Plan calmly,
                  <br />
                  <span className="italic">live clearly.</span>
                </h2>
                <p className="mt-3 max-w-sm text-sm text-white/85">
                  Track 1L bottles, steps, running pace, No Sugar &amp; Journal streaks, job &amp;
                  event applications, medicines, money spent, trips, and milestones.
                </p>
              </div>
            </div>
          </DayScene>
        </div>

        {/* Right clean sign-in form */}
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3451e8] text-white">
              <Clock className="h-5 w-5" />
            </span>
            <span className="font-serif-display text-2xl">PlanKaro</span>
          </div>

          <h1 className="font-serif-display text-[38px] leading-none">
            {mode === 'login' ? 'Welcome back.' : 'Create your space.'}
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm pk-text-muted">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0e9f6e]" />
            {cloudReady
              ? 'Secured by Supabase Auth & Row-Level Security.'
              : 'Sign in locally now, or connect Supabase in Settings for encrypted cloud sync.'}
          </p>

          {errorMsg && (
            <div className="mt-4 rounded-xl border border-[#fecdd3] bg-[#fff1f2] px-3.5 py-2.5 text-xs font-semibold text-[#e11d48]">
              {errorMsg}
            </div>
          )}
          {infoMsg && (
            <div className="mt-4 rounded-xl border border-[#a7f3d0] bg-[#ecfdf5] px-3.5 py-2.5 text-xs font-semibold text-[#0e9f6e]">
              {infoMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            {mode === 'signup' && (
              <label className="block">
                <span className="dl-eyebrow">Your name</span>
                <span className="relative mt-1.5 block">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                  <input
                    type="text"
                    placeholder="e.g. Ayush"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-4 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </span>
              </label>
            )}

            <label className="block">
              <span className="dl-eyebrow">Email</span>
              <span className="relative mt-1.5 block">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-4 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                />
              </span>
            </label>

            <label className="block">
              <span className="dl-eyebrow">Password</span>
              <span className="relative mt-1.5 block">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-4 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                />
              </span>
            </label>

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#3451e8] text-sm font-semibold text-white shadow-md shadow-[#3451e8]/25 transition-colors hover:bg-[#2238c2] disabled:opacity-60"
            >
              {busy ? 'Working...' : mode === 'login' ? 'Sign in' : 'Create account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => onSignIn(name.trim() || 'Friend', '')}
            className="mt-3 h-11 w-full rounded-full border border-[#e4e7f1] bg-white text-sm font-semibold text-[#0e1530] transition-colors hover:bg-[#f7f8fc] dark:border-white/15 dark:bg-white/[0.05] dark:text-white"
          >
            Continue offline on this device
          </button>

          <p className="mt-5 text-center text-xs pk-text-muted">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="font-semibold text-[#3451e8] hover:underline"
            >
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
