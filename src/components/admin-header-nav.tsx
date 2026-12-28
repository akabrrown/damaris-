'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/posts', label: 'Writing' },
  { href: '/admin/comments', label: 'Comments' },
  { href: '/admin/books', label: 'Books' },
  { href: '/admin/about', label: 'Settings' },
  { href: '/admin/subscribers', label: 'Subscribers' },
  { href: '/admin/notifications', label: 'Notifications' },
  { href: '/admin/audit', label: 'Audit' },
];

export function AdminHeaderNav() {
  const pathname = usePathname() || '';

  return (
    <nav aria-label="Admin navigation" className="-mx-4 sm:mx-0">
      <div className="flex items-center gap-1 overflow-x-auto px-4 sm:px-0 pb-1 sm:pb-0 [scrollbar-width:thin]">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 min-h-[40px] inline-flex items-center px-3 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-sage-soft text-ink border border-line'
                  : 'text-muted hover:text-ink hover:bg-paper-deep/60'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
