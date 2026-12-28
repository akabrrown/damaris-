import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { AdminHeaderNav } from '@/components/admin-header-nav';

export const metadata: Metadata = {
  title: {
    default: 'Admin',
    template: '%s | Admin',
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      'max-image-preview': 'none',
      'max-snippet': 0,
      'max-video-preview': 0,
    },
  },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      {user && (
        <header className="bg-paper-deep border-b border-line sticky top-0 z-40">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-3">
            <div className="flex items-center justify-between gap-3">
              <Link href="/admin" className="flex items-center gap-2.5 font-serif text-xl text-ink font-semibold shrink-0 min-h-[44px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/logo-monogram.png"
                  alt=""
                  width={29}
                  height={40}
                  className="h-9 sm:h-10 w-auto object-contain mix-blend-multiply contrast-125"
                />
                <span>Admin</span>
              </Link>

              <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                <Link
                  href="/"
                  target="_blank"
                  className="min-h-[40px] inline-flex items-center px-2.5 rounded-md text-moss hover:text-ink hover:bg-paper/70 underline underline-offset-2 whitespace-nowrap"
                >
                  View site
                </Link>
                <form action="/auth/signout" method="POST">
                  <button
                    type="submit"
                    className="min-h-[40px] inline-flex items-center px-2.5 rounded-md text-muted hover:text-alert hover:bg-paper/70 cursor-pointer whitespace-nowrap"
                  >
                    Sign out
                  </button>
                </form>
              </div>
            </div>

            <div className="mt-3 border-t border-line/70 pt-3">
              <AdminHeaderNav />
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 w-full max-w-[1200px] mx-auto p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}
