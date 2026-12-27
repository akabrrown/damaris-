'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { ScrollProgressBar } from './motion-primitives';
import { BotanicalSprig } from './botanical-art';
import { resolveAuthorName } from '@/lib/site-config';

const navItems = [
  { num: '01', label: 'Home', href: '/' },
  { num: '02', label: 'Poetry', href: '/poetry' },
  { num: '03', label: 'Stories', href: '/stories' },
  { num: '04', label: 'Reflections', href: '/reflections' },
  { num: '05', label: 'Quotes', href: '/quotes' },
  { num: '06', label: 'Books', href: '/books' },
  { num: '07', label: 'About', href: '/about' },
];

export interface PublicHeaderProps {
  authorName?: string;
}

export function PublicHeader({ authorName }: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Subtle border/elevation transition on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto-close mobile menu when user scrolls on smaller screens
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const startY = window.scrollY;
    const handleScroll = () => {
      if (Math.abs(window.scrollY - startY) > 12) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Auto-close on page navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const displayName = resolveAuthorName(authorName);

  return (
    <>
      <header
        className={`w-full border-b sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-line/60 bg-paper/65 backdrop-blur-md backdrop-saturate-150 shadow-[0_4px_24px_-12px_rgba(35,39,32,0.16)]'
            : 'border-transparent bg-transparent'
        }`}
      >
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-4">
        {/* Monogram Logo */}
        <Link
          href="/"
          aria-label={`${displayName} — Home`}
          className="group inline-flex items-center focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-sm shrink-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-monogram.png"
            alt={displayName}
            width={40}
            height={56}
            decoding="async"
            fetchPriority="high"
            className="h-14 sm:h-16 w-auto object-contain mix-blend-multiply shrink-0 contrast-125 transition-transform duration-300 group-hover:scale-[1.05]"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main Navigation" className="hidden md:flex items-center space-x-5 lg:space-x-7 shrink-0">
          {navItems.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link-editorial text-[15px] font-medium py-1 transition-colors duration-200 ${
                  isActive ? 'text-ink font-semibold' : 'text-muted hover:text-ink'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Mobile Navigation Toggle (touch target >= 44x44) */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 text-ink rounded-full border border-line bg-paper hover:bg-sage-soft/70 hover:border-moss/50 transition-all duration-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-moss cursor-pointer shrink-0"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5 text-ink" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5 text-ink" aria-hidden="true" />
          )}
        </button>
      </div>

        {/* Hairline Reading Scroll Progress Indicator */}
        <ScrollProgressBar />
      </header>

      {/* Editorial Slide-In Side Drawer (rendered outside <header> so backdrop-blur never traps position: fixed) */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-[60] flex justify-end">
          {/* Soft warm scrim backdrop */}
          <div
            aria-hidden="true"
            onClick={() => setMobileMenuOpen(false)}
            className="drawer-backdrop fixed inset-0 bg-ink/35 backdrop-blur-[2px]"
          />

          {/* Slide-in Drawer Panel */}
          <aside
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="drawer-panel relative z-10 w-[84vw] max-w-[340px] h-full bg-paper border-l border-line shadow-[0_0_48px_-12px_rgba(35,39,32,0.35)] flex flex-col justify-between overflow-y-auto"
          >
            {/* Subtle decorative botanical watermark */}
            <BotanicalSprig
              className="pointer-events-none absolute -right-8 bottom-20 w-44 h-44 text-sage/35 rotate-[-14deg]"
            />

            {/* Drawer Top Header */}
            <div>
              <div className="px-6 pt-5 pb-4 border-b border-line/80 flex items-center justify-between gap-3">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={`${displayName} — Home`}
                  className="inline-flex items-center"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/logo-monogram.png"
                    alt={displayName}
                    width={32}
                    height={44}
                    className="h-11 w-auto object-contain mix-blend-multiply contrast-125"
                  />
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-w-[40px] min-h-[40px] rounded-full border border-line bg-paper-deep/60 hover:bg-sage-soft flex items-center justify-center text-ink transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Section Label */}
              <div className="px-6 pt-5 pb-2">
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.18em] text-muted">
                  Contents
                </span>
              </div>

              {/* Numbered Editorial Serif Navigation Links */}
              <nav aria-label="Site sections" className="relative z-10 px-4 pb-4">
                <ul className="divide-y divide-line/45 list-none m-0 p-0">
                  {navItems.map((item, idx) => {
                    const isActive =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname === item.href || pathname.startsWith(item.href + '/');

                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          style={{ animationDelay: `${60 + idx * 38}ms` }}
                          className={`drawer-link group flex items-center justify-between px-3 py-3.5 rounded-xl transition-all duration-200 min-h-[52px] ${
                            isActive
                              ? 'bg-sage-soft/85 text-ink'
                              : 'text-ink/85 hover:bg-paper-deep/75 hover:text-ink'
                          }`}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <div className="flex items-baseline gap-3.5">
                            <span
                              className={`text-[11px] font-sans tabular-nums tracking-wider ${
                                isActive ? 'text-moss font-semibold' : 'text-muted/75'
                              }`}
                            >
                              {item.num}
                            </span>
                            <span
                              className={`font-serif text-2xl leading-none tracking-tight ${
                                isActive ? 'font-medium text-ink' : 'font-normal'
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>

                          <ArrowUpRight
                            className={`w-4 h-4 transition-all duration-200 ${
                              isActive
                                ? 'text-moss opacity-100'
                                : 'text-muted/40 group-hover:text-moss group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                            }`}
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            {/* Drawer Footer */}
            <div className="relative z-10 px-6 py-5 border-t border-line/80 bg-paper-deep/50 space-y-3">
              <p className="font-serif italic text-sm text-muted leading-snug m-0">
                &ldquo;I give the unsaid a language of its own.&rdquo;
              </p>

              <div className="flex items-center gap-4 text-xs font-sans text-moss font-medium">
                <a
                  href="https://www.instagram.com/damaris__caroline?xtok=dnNqNXhvOXZldzFl&utm_source=qr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink underline underline-offset-2"
                >
                  Instagram
                </a>
                <a
                  href="https://x.com/carolinedonkor?s=11"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink underline underline-offset-2"
                >
                  X
                </a>
                <a
                  href="https://medium.com/@carolinedamaris22"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ink underline underline-offset-2"
                >
                  Medium
                </a>
                <a
                  href="mailto:carolinedamaris22@gmail.com"
                  className="hover:text-ink underline underline-offset-2"
                >
                  Email
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
