'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import { Train, Ticket, Search, ShieldCheck, LogOut, User as UserIcon, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin, loading } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="bg-rail-navy text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-lg bg-rail-blue flex items-center justify-center text-rail-accent font-bold shadow-inner group-hover:bg-rail-blue/80 transition">
              <Train className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1">
                Rail<span className="text-amber-400">Reserve</span>
              </span>
              <span className="block text-[10px] text-gray-300 font-medium tracking-wider uppercase -mt-1">
                Simulation System
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-medium">
            <Link
              href="/"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                isActive('/') ? 'bg-rail-blue text-amber-400' : 'text-gray-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Search className="w-4 h-4" />
              Find Trains
            </Link>

            <Link
              href="/pnr-status"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                isActive('/pnr-status') ? 'bg-rail-blue text-amber-400' : 'text-gray-200 hover:text-white hover:bg-white/10'
              }`}
            >
              <Search className="w-4 h-4" />
              PNR Enquiry
            </Link>

            {user && (
              <Link
                href="/bookings"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                  isActive('/bookings') ? 'bg-rail-blue text-amber-400' : 'text-gray-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <Ticket className="w-4 h-4" />
                My Bookings
              </Link>
            )}

            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition ${
                  pathname.startsWith('/admin') ? 'bg-amber-500 text-rail-dark font-semibold' : 'text-amber-300 hover:bg-amber-400/20'
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Portal
              </Link>
            )}
          </div>

          {/* Auth Section */}
          <div className="hidden md:flex items-center space-x-4">
            {loading ? (
              <div className="w-20 h-8 bg-white/10 animate-pulse rounded-md"></div>
            ) : user ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-xs bg-white/10 py-1.5 px-3 rounded-full border border-white/20">
                  <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-semibold text-gray-200">{user.full_name}</span>
                  {user.role === 'ADMIN' && (
                    <span className="bg-amber-400 text-rail-dark px-1.5 py-0.5 rounded text-[10px] font-bold">
                      ADMIN
                    </span>
                  )}
                </div>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="text-gray-300 hover:text-rose-400 p-1.5 rounded-md hover:bg-white/10 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-gray-200 hover:text-white px-3 py-1.5 rounded hover:bg-white/10 transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-rail-dark px-4 py-1.5 rounded-lg shadow-sm transition"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-gray-300 hover:text-white p-2"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-rail-dark border-t border-white/10 px-4 pt-3 pb-5 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-white/10"
          >
            Find Trains
          </Link>
          <Link
            href="/pnr-status"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-white/10"
          >
            PNR Enquiry
          </Link>
          {user && (
            <Link
              href="/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-white/10"
            >
              My Bookings
            </Link>
          )}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-md text-base font-medium text-amber-400 hover:bg-white/10"
            >
              Admin Portal
            </Link>
          )}

          <div className="pt-4 border-t border-white/10">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 text-sm text-gray-300">
                  Signed in as <span className="font-bold text-white">{user.full_name}</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 text-rose-400 font-medium hover:bg-white/10 rounded"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 bg-white/10 text-white font-medium rounded"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 bg-amber-500 text-rail-dark font-medium rounded"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
