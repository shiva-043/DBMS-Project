'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  LayoutDashboard,
  Train,
  MapPin,
  ClipboardList,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500 font-medium">
        Verifying administrative authorization...
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-rose-50 border border-rose-200 p-8 rounded-2xl space-y-4 shadow-sm">
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold text-rose-900">Admin Authorization Required</h1>
          <p className="text-xs text-rose-700 leading-relaxed">
            This section is restricted to administrative personnel. Please log in with the administrator account (<code className="bg-rose-100 px-1 py-0.5 rounded font-mono">admin@railway.com</code>).
          </p>
          <Link
            href="/login?redirect=/admin"
            className="inline-block px-5 py-2.5 bg-rail-navy text-white text-xs font-bold rounded-lg hover:bg-rail-navy/90 transition shadow"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  const navLinks = [
    { href: '/admin', label: 'Dashboard Metrics', icon: LayoutDashboard },
    { href: '/admin/trains', label: 'Manage Trains', icon: Train },
    { href: '/admin/stations', label: 'Manage Stations', icon: MapPin },
    { href: '/admin/bookings', label: 'Bookings Inspector', icon: ClipboardList },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Admin Header */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-rail-dark uppercase">
              Admin Portal
            </span>
            <span className="text-xs text-slate-500">• Administrator: {user?.full_name}</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            RailReserve Operations & Control
          </h1>
        </div>

        <Link
          href="/"
          className="text-xs font-semibold text-slate-500 hover:text-rail-navy flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Passenger Portal
        </Link>
      </div>

      {/* Admin Tab Navigation */}
      <div className="flex border-b border-slate-200 mb-6 text-xs font-semibold space-x-6 overflow-x-auto">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 pb-3 transition relative whitespace-nowrap ${
                isActive
                  ? 'text-rail-navy border-b-2 border-rail-navy font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {link.label}
            </Link>
          );
        })}
      </div>

      {children}
    </div>
  );
}
