'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navigation() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            FocusTTS
          </div>
          <ul className="flex gap-8">
            <li>
              <Link
                href="/"
                className={`font-medium transition-colors ${
                  isActive('/')
                    ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/history"
                className={`font-medium transition-colors ${
                  isActive('/history')
                    ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                History
              </Link>
            </li>
            <li>
              <Link
                href="/settings"
                className={`font-medium transition-colors ${
                  isActive('/settings')
                    ? 'text-indigo-600 border-b-2 border-indigo-600 pb-1'
                    : 'text-slate-600 hover:text-indigo-600'
                }`}
              >
                Settings
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
