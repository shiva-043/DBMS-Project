'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import {
  LayoutDashboard,
  Train,
  MapPin,
  ClipboardList,
  ShieldAlert,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading } = useAuth();
  const pathname = usePathname();

  if (loading) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <div className="w-12 h-12 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-600">Verifying administrator authorization...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <div className="max-w-md mx-auto px-4 py-20 text-center">
          <div className="bg-white border border-rose-200 p-8 rounded-3xl space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#C8102E] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-black text-gray-900">Admin Authorization Required</h1>
            <p className="text-xs text-gray-600 leading-relaxed">
              This section is restricted to administrative personnel. Please log in with the designated administrator account (<code className="bg-rose-50 text-[#C8102E] px-1.5 py-0.5 rounded font-mono">admin@railway.com</code>).
            </p>
            <Link
              href="/login?redirect=/admin"
              className="inline-block px-6 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl transition shadow"
            >
              Sign In as Administrator
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navLinks = [
    { href: '/admin', label: 'Metrics Overview', icon: LayoutDashboard },
    { href: '/admin/trains', label: 'Manage Trains', icon: Train },
    { href: '/admin/stations', label: 'Manage Stations', icon: MapPin },
    { href: '/admin/bookings', label: 'Bookings Inspector', icon: ClipboardList },
  ];

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Admin Header */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-[#C8102E] border border-rose-200 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                ADMINISTRATIVE CONSOLE
              </span>
              <span className="text-xs text-gray-500">• {user?.full_name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
              RailReserve Network Operations
            </h1>
          </div>

          <Link
            href="/"
            className="text-xs font-bold text-gray-600 hover:text-[#C8102E] flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Return to Passenger Portal
          </Link>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="flex border-b border-gray-200 mb-8 text-xs font-bold space-x-2 sm:space-x-4 overflow-x-auto">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 pb-3 px-3 transition relative whitespace-nowrap ${
                  isActive
                    ? 'text-[#C8102E] border-b-2 border-[#C8102E]'
                    : 'text-gray-500 hover:text-gray-900'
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
    </div>
  );
}
