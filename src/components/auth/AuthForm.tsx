'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Compass, Loader2, Mail } from 'lucide-react';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { createClient } from '@/lib/supabase/client';
import { MATTE_BANNER } from '@/lib/ui/tones';
import { cn } from '@/lib/utils';

interface AuthFormProps {
  mode: 'login' | 'signup';
  nextPath?: string;
  initialError?: string;
  supabaseConfigured: boolean;
}

export function AuthForm({
  mode,
  nextPath = '/dashboard',
  initialError,
  supabaseConfigured,
}: AuthFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'github' | 'google' | null>(null);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [notice, setNotice] = useState<string | null>(null);

  const isLogin = mode === 'login';
  const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';

  async function handleEmailSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabaseConfigured) {
      setError('Supabase not configured. Check .env.local.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Enter email and password.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(signInError.message);
          return;
        }
        router.push(safeNext);
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
            data: fullName.trim() ? { full_name: fullName.trim() } : undefined,
          },
        });
        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push(safeNext);
          router.refresh();
        } else {
          setNotice('Account created. Check your email to confirm.');
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuth(provider: 'github' | 'google') {
    setError(null);
    setNotice(null);

    if (!supabaseConfigured) {
      setError('Supabase not configured. Check .env.local.');
      return;
    }

    setOauthLoading(provider);
    try {
      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setOauthLoading(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OAuth sign-in failed.');
      setOauthLoading(null);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="h-[64px] border-b border-[var(--border-default)] bg-[var(--bg-canvas)]">
        <div className="mx-auto flex h-full w-full max-w-[1024px] items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
            <span className="flex size-[28px] items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--accent-on-primary)]">
              <Compass className="size-4" />
            </span>
            <span>DevTrack</span>
          </Link>

          <ThemeToggle variant="button" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1024px] flex-1 items-center px-6 py-12">
        <div className="grid w-full gap-[16px] lg:grid-cols-[416px_1fr]">
          <section className="flex flex-col justify-between rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-[32px]">
            <div>
              <p className="text-[12px] font-medium text-[var(--text-secondary)]">
                9-phase SDLC workspace
              </p>
              <h2 className="mt-4 text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
                Track every phase of your software build.
              </h2>
              <p className="mt-3 text-[14px] leading-[20px] text-[var(--text-secondary)]">
                Ideation to maintenance in 9 structured phases.
              </p>
            </div>

            <div className="mt-8 border-t border-[var(--border-default)] pt-4 font-mono text-[11px] text-[var(--text-secondary)]">
              P0–P8 · ISO/IEC 25010 · Solo &amp; Full SE Modes
            </div>
          </section>

          <section className="rounded-[16px] border border-[var(--border-default)] bg-[var(--bg-surface)] p-[32px]">
            <h1 className="text-[32px] leading-[40px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">
              {isLogin ? 'Sign in' : 'Create account'}
            </h1>
            <p className="mt-1 text-[14px] leading-[20px] text-[var(--text-secondary)]">
              {isLogin ? 'Continue to DevTrack.' : 'Start tracking your projects.'}
            </p>

            {!supabaseConfigured && (
              <div className={cn('mt-5 flex items-start gap-2.5 rounded-[12px] p-3 text-xs', MATTE_BANNER.warning)}>
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">Supabase not configured</p>
                  <p className="mt-0.5 opacity-90">
                    Add Supabase URL and anon key to <code className="font-mono">.env.local</code>.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className={cn('mt-5 flex items-start gap-2 rounded-[12px] p-3 text-xs', MATTE_BANNER.error)}>
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {notice && (
              <div className={cn('mt-5 flex items-start gap-2 rounded-[12px] p-3 text-xs', MATTE_BANNER.success)}>
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={loading || oauthLoading !== null}
                onClick={() => handleOAuth('github')}
                className="h-[40px]"
              >
                {oauthLoading === 'github' ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                )}
                GitHub
              </Button>

              <Button
                type="button"
                variant="outline"
                disabled={loading || oauthLoading !== null}
                onClick={() => handleOAuth('google')}
                className="h-[40px]"
              >
                {oauthLoading === 'google' ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <svg className="size-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                )}
                Google
              </Button>
            </div>

            <div className="my-5 flex items-center gap-3">
              <Separator className="flex-1 bg-[var(--border-default)]" />
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                OR EMAIL
              </span>
              <Separator className="flex-1 bg-[var(--border-default)]" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-1.5">
                  <Label htmlFor="fullName" className="text-[12px] font-medium text-[var(--text-secondary)]">
                    Name <span className="opacity-70">(optional)</span>
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-[12px] font-medium text-[var(--text-secondary)]">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  placeholder={isLogin ? '••••••••' : 'Min. 6 characters'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                disabled={loading || oauthLoading !== null}
                className="h-[40px] w-full"
              >
                {loading ? <Loader2 className="size-4 animate-spin" /> : <Mail className="size-4" />}
                {loading
                  ? isLogin
                    ? 'Signing in...'
                    : 'Creating...'
                  : isLogin
                    ? 'Sign in'
                    : 'Create account'}
              </Button>
            </form>

            <p className="mt-6 text-center text-[12px] text-[var(--text-secondary)]">
              {isLogin ? (
                <>
                  New here?{' '}
                  <Link href="/signup" className="font-semibold text-[var(--text-primary)] underline underline-offset-4">
                    Create account
                  </Link>
                </>
              ) : (
                <>
                  Have an account?{' '}
                  <Link href="/login" className="font-semibold text-[var(--text-primary)] underline underline-offset-4">
                    Sign in
                  </Link>
                </>
              )}
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
