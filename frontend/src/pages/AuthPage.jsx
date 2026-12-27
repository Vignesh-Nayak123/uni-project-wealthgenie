import React, { useState } from 'react';
import {
  ArrowRight,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import LedgerMark from '../components/layout/LedgerMark';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage() {
  const {
    signIn,
    signUp,
    error,
    message,
    configError,
    isConfigured,
    clearError,
    clearMessage,
  } = useAuth();

  const [mode, setMode] = useState('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isSignup = mode === 'signup';

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setFormError('');
    clearError();
    clearMessage();
  };

  const validate = () => {
    if (!EMAIL_PATTERN.test(email.trim())) {
      return 'Enter a valid email address.';
    }
    if (password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    if (isSignup && displayName.trim().length < 2) {
      return 'Enter a display name of at least 2 characters.';
    }
    if (isSignup && password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    clearError();
    clearMessage();

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError('');
    setSubmitting(true);

    try {
      if (isSignup) {
        await signUp({ email, password, displayName });
        setPassword('');
        setConfirmPassword('');
      } else {
        await signIn(email, password);
      }
    } catch (submitError) {
      setFormError(
        submitError.message || 'Authentication failed. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const visibleError = formError || error;

  return (
    <main className="min-h-screen bg-canvas text-ink px-4 py-5 sm:px-8 lg:px-12 lg:py-8">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[74rem] flex-col">
        <header className="flex items-center gap-3 border-b border-rule pb-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-surface-control bg-surface-raised text-action">
            <LedgerMark className="h-6 w-6" />
          </span>
          <span className="text-xl font-semibold tracking-tight">WealthGenie</span>
          <span className="ml-auto hidden text-sm text-muted sm:block">Personal finance learning · India</span>
        </header>
        <div className="grid flex-1 items-center gap-8 py-5 sm:py-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,.84fr)] lg:gap-14">
          <section aria-labelledby="auth-title" className="wg-panel w-full max-w-[32rem] px-4 py-5 sm:p-8">
          <div className="mb-5 sm:mb-6">
            <p className="mb-1.5 text-sm font-semibold text-muted">Account access</p>
            <h1 id="auth-title" className="text-[clamp(1.875rem,3.5vw,2.5rem)] font-semibold leading-tight tracking-[-.035em] text-ink">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">
              {isSignup ? 'Create a fieldbook for your lessons, goals and money check-ups.' : 'Sign in to continue your lessons, goals and money check-ups.'}
            </p>
          </div>

          {!isConfigured && (
            <div role="status" className="mb-5 flex items-start gap-2.5 border-l-2 border-amber-600 bg-amber-50 px-3.5 py-3 text-sm leading-relaxed text-amber-950">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <div className="min-w-0">
                <p>{isSignup ? 'Account creation is unavailable in this installation.' : 'Sign-in is unavailable in this installation.'}</p>
                <details className="mt-1">
                  <summary className="cursor-pointer text-xs font-semibold">Setup details</summary>
                  <p className="mt-1.5 break-words text-xs leading-relaxed">{configError}</p>
                </details>
              </div>
            </div>
          )}

          {message && (
            <div role="status" className="mb-4 p-3 rounded-md border border-genie-200 bg-genie-50 text-xs text-genie-900 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {visibleError && (
            <div role="alert" className="mb-4 p-3 rounded-md border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{visibleError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
                <label htmlFor="displayName" className="mb-1.5 block text-sm font-semibold text-navy-900">
                  Display name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="displayName"
                    type="text"
                    autoComplete="name"
                    required
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="wg-input block min-h-12 w-full rounded-control border border-surface-control bg-surface-field py-3 pl-10 pr-3 text-base text-navy-950 placeholder:text-slate-500 focus:border-genie-700 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-genie-700"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-navy-900">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="wg-input block min-h-12 w-full rounded-control border border-surface-control bg-surface-field py-3 pl-10 pr-3 text-base text-navy-950 placeholder:text-slate-500 focus:border-genie-700 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-genie-700"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-navy-900">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="wg-input block min-h-12 w-full rounded-control border border-surface-control bg-surface-field py-3 pl-10 pr-12 text-base text-navy-950 placeholder:text-slate-500 focus:border-genie-700 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-genie-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded text-navy-700 hover:bg-canvas-subtle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-semibold text-navy-900">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-navy-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter your password"
                    className="wg-input block min-h-12 w-full rounded-control border border-surface-control bg-surface-field py-3 pl-10 pr-3 text-base text-navy-950 placeholder:text-slate-500 focus:border-genie-700 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-genie-700"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !isConfigured}
              className="wg-action mt-1 w-full min-h-12"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {submitting
                  ? isSignup
                    ? 'Creating account...'
                    : 'Signing in...'
                  : isSignup
                    ? 'Create account'
                    : 'Sign in'}
              </span>
              {isConfigured && !submitting && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-4 border-b border-navy-200 pb-5 text-sm text-navy-700">
            {isSignup ? 'Already have an account?' : 'New to WealthGenie?'}{' '}
            <button
              type="button"
              onClick={() => switchMode(isSignup ? 'login' : 'signup')}
              className="inline-flex min-h-8 items-center font-semibold text-genie-800 underline decoration-genie-400 underline-offset-4 hover:text-genie-950"
            >
              {isSignup ? 'Sign in' : 'Create one'}
            </button>
          </div>

          {isSignup && (
            <p className="mt-3 text-xs text-navy-700 leading-relaxed">
              We may send you an email to confirm your address. Please open
              it before signing in.
            </p>
          )}
        <div className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-navy-700">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>
            Your information is private to your account. WealthGenie never
            asks for bank passwords, PINs or OTPs.
          </span>
        </div>
          </section>
          <aside aria-label="About WealthGenie" className="min-w-0 max-w-xl py-2 lg:py-6">
            <p className="mb-3 text-sm font-semibold text-action">Learn, plan and practise</p>
            <h2 className="text-[clamp(1.65rem,3vw,2.35rem)] font-semibold leading-tight tracking-tight text-ink">Understand your money with your own numbers.</h2>
            <p className="mt-3 max-w-[44ch] text-sm leading-relaxed text-muted">Financial education for India, with tools for budgeting, saving and investment practice.</p>
            <ol className="mt-6 border-y border-rule divide-y divide-slate-200">
              <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-4">
                <span aria-hidden="true" className="text-sm font-semibold tabular-nums text-action">01</span>
                <div><p className="font-semibold text-ink">Follow guided lessons</p><p className="mt-1 text-sm text-muted">Build your understanding through topics and short quizzes.</p></div>
              </li>
              <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-4">
                <span aria-hidden="true" className="text-sm font-semibold tabular-nums text-action">02</span>
                <div><p className="font-semibold text-ink">Review your budget and goals</p><p className="mt-1 text-sm text-muted">Use your own income, spending and savings to explore what-if estimates.</p></div>
              </li>
              <li className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 py-4">
                <span aria-hidden="true" className="text-sm font-semibold tabular-nums text-action">03</span>
                <div><p className="font-semibold text-ink">Practise in a virtual account</p><p className="mt-1 text-sm text-muted">Explore markets without placing real orders.</p></div>
              </li>
            </ol>
            <p className="mt-4 text-xs leading-relaxed text-muted">For education only. WealthGenie is not a SEBI-registered investment adviser.</p>
          </aside>
        </div>
      </div>
    </main>
  );
}
