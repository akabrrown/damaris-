'use client';

import React, { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<'password' | 'magic'>('password');
  const [isPending, startTransition] = useTransition();
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleSignIn = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    startTransition(async () => {
      const supabase = createClient();

      if (mode === 'magic') {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
          },
        });

        if (error) {
          setErrorMsg(error.message);
        } else {
          setInfoMsg('Check your email for the magic sign-in link.');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setErrorMsg('Could not sign in with those details. Please check your credentials.');
        } else {
          router.push('/admin');
          router.refresh();
        }
      }
    });
  };

  return (
    <div className="max-w-[440px] mx-auto py-16 sm:py-24">
      <div className="border border-line bg-paper rounded-2xl p-8 shadow-xs">
        <div className="flex flex-col items-center text-center mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-monogram.png"
            alt="Caroline Damaris Donkor monogram"
            width={68}
            height={96}
            className="h-24 w-auto object-contain mix-blend-multiply contrast-125 mb-4"
          />
          <h1 className="font-serif text-3xl text-ink font-normal tracking-tight mb-1">
            Author Sign In
          </h1>
          <p className="text-sm text-muted">
            Private administration area for Caroline Damaris Donkor.
          </p>
        </div>

        {errorMsg && (
          <div role="alert" className="p-3 mb-4 bg-paper-deep border border-alert text-alert text-sm">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div role="status" className="p-3 mb-4 bg-sage-soft border border-line text-ink text-sm">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs uppercase tracking-wider text-muted font-medium mb-1">
              Email Address
            </label>
            <input
              type="email"
              id="admin-email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 bg-paper border border-ink text-ink text-base rounded-none focus:outline-2 focus:outline-moss"
              placeholder="you@domain.com"
            />
          </div>

          {mode === 'password' && (
            <div>
              <label htmlFor="admin-pass" className="block text-xs uppercase tracking-wider text-muted font-medium mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="admin-pass"
                  name="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-3 pr-10 py-2 bg-paper border border-ink text-ink text-base rounded-none focus:outline-2 focus:outline-moss"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-muted hover:text-ink transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-[-2px] rounded-sm"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-sage hover:bg-sage/80 border border-ink text-ink font-medium text-base transition-colors cursor-pointer disabled:opacity-60"
          >
            {isPending ? 'Signing in…' : mode === 'magic' ? 'Send Magic Link' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-line text-center">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'password' ? 'magic' : 'password');
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="text-xs text-moss hover:text-ink underline underline-offset-2"
          >
            {mode === 'password' ? 'Sign in with email magic link instead' : 'Sign in with password instead'}
          </button>
        </div>
      </div>
    </div>
  );
}
