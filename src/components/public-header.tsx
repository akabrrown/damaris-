'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { ScrollProgressBar } from './motion-primitives';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Poetry', href: '/poetry' },
  { label: 'Stories', href: '/stories' },
  { label: 'Reflections', href: '/reflections' },
  { label: 'Quotes', href: '/quotes' },
  { label: 'Books', href: '/books' },
  { label: 'About', href: '/about' },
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

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [mobileMenuOpen]);

  // Auto-close on page navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const displayName =
    authorName && authorName !== '[Author Name]' ? authorName : 'Caroline Damaris Donkor';

  return (
    <header
      className={`w-full border-b sticky top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-line bg-paper/95 backdrop-blur-xs shadow-[0_2px_16px_-10px_rgba(35,39,32,0.18)]'
          : 'border-line/70 bg-paper'
      }`}
    >
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-4">
        {/* Monogram Logo + Author Wordmark */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 sm:gap-3 min-w-0 focus-visible:outline-2 focus-visible:outline-moss focus-visible:outline-offset-4 rounded-sm"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo-monogram.png"
            alt=""
            width={48}
            height={48}
            className="h-11 sm:h-12 w-auto object-contain mix-blend-multiply shrink-0 transition-transform duration-300 group-hover:scale-[1.04]"
          />
          <span className="font-serif text-lg sm:text-2xl text-ink tracking-tight leading-tight truncate group-hover:text-moss transition-colors duration-200">
            {displayName}
          </span>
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
                  isActive
                    ? 'text-ink font-semibold'
                    : 'text-muted hover:text-ink'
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
          className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center p-2.5 text-ink rounded-lg border border-line/80 bg-paper hover:bg-paper-deep transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-moss cursor-pointer shrink-0"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5 text-ink transition-transform duration-200" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5 text-ink transition-transform duration-200" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation List (expandable list with gentle drop animation) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile Navigation"
          className="menu-drop md:hidden border-t border-line bg-paper px-4 py-4 space-y-1 shadow-sm"
        >
          {navItems.map((item, idx) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(item.href + '/');

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{ animationDelay: `${idx * 30}ms` }}
                className={`block py-3 px-3 rounded-lg text-lg min-h-[44px] flex items-center transition-colors duration-150 ${
                  isActive
                    ? 'text-ink bg-sage-soft font-semibold'
                    : 'text-muted hover:text-ink hover:bg-paper-deep'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}

      {/* Hairline Reading Scroll Progress Indicator */}
      <ScrollProgressBar />
    </header>
  );
}
