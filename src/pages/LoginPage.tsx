import { useState } from 'react';
import { ArrowRight, Clock, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import DayScene from '../components/planner/DayScene';
import {
  isSupabaseConfigured,
  signInWithEmail,
  signUpWithEmail,
  verifyEmailOtp,
} from '../lib/supabase';

interface LoginPageProps {
  onSignIn: (name: string, email: string, displayName?: string) => void;
}

export function LoginPage({ onSignIn }: LoginPageProps) {
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [mode, setMode] = useState<'login' | 'signup' | 'verify'>('login');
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
        displayName.trim() || name.trim() || cleanEmail.split('@')[0] || 'Friend',
      );
      return;
    }

    if (mode === 'verify') {
      if (otpCode.trim().length < 6) {
        setErrorMsg('Please enter the 6-digit verification code sent to your email.');
        return;
      }
      setBusy(true);
      try {
        const res = await verifyEmailOtp(cleanEmail, otpCode);
        if (!res.ok) {
          setErrorMsg(res.error ?? 'Invalid or expired code. Please check your inbox.');
          return;
        }
        onSignIn(res.name ?? 'Friend', res.email ?? cleanEmail, res.displayName);
      } finally {
        setBusy(false);
      }
      return;
    }

    if (mode === 'signup') {
      const strong =
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /\d/.test(password) &&
        /[^A-Za-z0-9]/.test(password);
      if (!cleanEmail || !strong) {
        setErrorMsg(
          'Use a strong password: 8+ characters with uppercase, lowercase, number, and symbol.',
        );
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match. Please re-enter the same password.');
        return;
      }
    } else if (!cleanEmail || password.length < 6) {
      setErrorMsg('Enter your email and password.');
      return;
    }

    setBusy(true);
    try {
      const res =
        mode === 'signup'
          ? await signUpWithEmail(cleanEmail, password, name, displayName)
          : await signInWithEmail(cleanEmail, password);
      if (!res.ok) {
        setErrorMsg(res.error ?? 'Authentication failed. Please try again.');
        return;
      }
      if ('needsConfirm' in res && res.needsConfirm) {
        setInfoMsg(
          `Account created! We sent a verification email to ${cleanEmail}. Open your inbox (check Spam / Promotions too) and click the confirmation link — then return here to Sign in. If your email includes a 6-digit code, you can enter it below instead.`,
        );
        setMode('verify');
        return;
      }
      onSignIn(res.name ?? 'Friend', res.email ?? cleanEmail, res.displayName);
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
            {mode === 'verify'
              ? 'Verify your email.'
              : mode === 'login'
                ? 'Welcome back.'
                : 'Create your space.'}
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
            {mode === 'verify' ? (
              <label className="block">
                <span className="dl-eyebrow">6-digit email verification code</span>
                <span className="relative mt-1.5 block">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="h-12 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-4 text-center text-lg font-bold tracking-[0.35em] outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                  />
                </span>
              </label>
            ) : (
              <>
                {mode === 'signup' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="dl-eyebrow">Full name</span>
                      <span className="relative mt-1.5 block">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ayush Kumar"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-3 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                        />
                      </span>
                    </label>
                    <label className="block">
                      <span className="dl-eyebrow">Display name</span>
                      <span className="relative mt-1.5 block">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                        <input
                          type="text"
                          required
                          placeholder="Shown on app & cards"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-3 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                        />
                      </span>
                    </label>
                  </div>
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
                      type={showPass ? 'text' : 'password'}
                      placeholder={mode === 'signup' ? 'Min 8 chars, Aa1!' : '••••••••'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-11 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a91ab] hover:text-[#3451e8]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </span>
                  {mode === 'signup' && password.length > 0 && (() => {
                    const checks = [
                      { ok: password.length >= 8, label: '8+ chars' },
                      { ok: /[A-Z]/.test(password), label: 'Uppercase' },
                      { ok: /[a-z]/.test(password), label: 'Lowercase' },
                      { ok: /\d/.test(password), label: 'Number' },
                      { ok: /[^A-Za-z0-9]/.test(password), label: 'Symbol' },
                    ];
                    const score = checks.filter((c) => c.ok).length;
                    const barColor =
                      score <= 2 ? '#e5486a' : score <= 4 ? '#f59e0b' : '#0e9f6e';
                    return (
                      <div className="mt-2 space-y-1.5">
                        <div className="grid grid-cols-5 gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span
                              key={n}
                              className="h-1.5 rounded-full transition-colors"
                              style={{
                                backgroundColor: n <= score ? barColor : 'rgba(138,145,171,0.2)',
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10.5px] font-semibold">
                          {checks.map((c) => (
                            <span
                              key={c.label}
                              className={c.ok ? 'text-[#0e9f6e]' : 'pk-text-muted'}
                            >
                              {c.ok ? '✓' : '·'} {c.label}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </label>

                {mode === 'signup' && (
                  <label className="block">
                    <span className="dl-eyebrow">Confirm password</span>
                    <span className="relative mt-1.5 block">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a91ab]" />
                      <input
                        type={showConfirmPass ? 'text' : 'password'}
                        required
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#e4e7f1] bg-[#f7f8fc] pl-10 pr-11 text-sm outline-none focus:border-[#3451e8] dark:border-white/10 dark:bg-white/[0.05]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPass((v) => !v)}
                        aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a91ab] hover:text-[#3451e8]"
                      >
                        {showConfirmPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </span>
                    {confirmPassword.length > 0 && confirmPassword !== password && (
                      <p className="mt-1 text-[11px] font-semibold text-[#e5486a]">
                        Passwords do not match
                      </p>
                    )}
                  </label>
                )}
              </>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#3451e8] text-sm font-semibold text-white shadow-md shadow-[#3451e8]/25 transition-colors hover:bg-[#2238c2] disabled:opacity-60"
            >
              {busy
                ? 'Working...'
                : mode === 'verify'
                  ? 'Verify & continue'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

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
