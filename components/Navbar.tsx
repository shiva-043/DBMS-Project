'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import {
  Train,
  Ticket,
  Search,
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Menu,
  X,
  ChevronDown,
  MapPin,
  Tag,
  HelpCircle,
  CalendarCheck,
  Compass,
  FileText
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin, loading } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  const toggleDropdown = (name: string) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm no-print" ref={navRef}>
      {/* Top red micro-strip for Trenitalia brand identity */}
      <div className="h-1 bg-[#C8102E] w-full" />

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-lg bg-[#C8102E] flex items-center justify-center text-white shadow-md group-hover:bg-[#A50F27] transition-colors">
              <Train className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="text-2xl font-black tracking-tight text-gray-900">
                  Rail<span className="text-[#C8102E]">Reserve</span>
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase bg-rose-50 text-[#C8102E] border border-rose-200">
                  EXPRESS
                </span>
              </div>
              <span className="text-[11px] font-medium text-gray-500 tracking-wide mt-1">
                Indian Railway Booking & Travel Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (5 Trenitalia Pillars) */}
          <nav className="hidden lg:flex items-center space-x-1">
            {/* 1. BOOK */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('book')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                  pathname.startsWith('/trains') || pathname.startsWith('/booking') || activeDropdown === 'book'
                    ? 'text-[#C8102E] bg-rose-50/70'
                    : 'text-gray-700 hover:text-[#C8102E] hover:bg-gray-50'
                }`}
              >
                <span>BOOK</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === 'book' ? 'rotate-180 text-[#C8102E]' : 'text-gray-400'}`} />
              </button>

              {activeDropdown === 'book' && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    href="/trains"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <Search className="w-5 h-5 text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">Search Trains</div>
                      <div className="text-xs text-gray-500">Live seat availability & schedules</div>
                    </div>
                  </Link>
                  <Link
                    href="/#popular-routes"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <Train className="w-5 h-5 text-gray-500 group-hover:text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">Popular Corridors</div>
                      <div className="text-xs text-gray-500">Rajdhani & coastal express lines</div>
                    </div>
                  </Link>
                  <Link
                    href="/#map-explorer"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <Compass className="w-5 h-5 text-gray-500 group-hover:text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">Interactive Map Planner</div>
                      <div className="text-xs text-gray-500">Select source & destination visually</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* 2. DESTINATIONS */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('destinations')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                  pathname.startsWith('/destinations') || activeDropdown === 'destinations'
                    ? 'text-[#C8102E] bg-rose-50/70'
                    : 'text-gray-700 hover:text-[#C8102E] hover:bg-gray-50'
                }`}
              >
                <span>DESTINATIONS</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === 'destinations' ? 'rotate-180 text-[#C8102E]' : 'text-gray-400'}`} />
              </button>

              {activeDropdown === 'destinations' && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    href="/destinations"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <MapPin className="w-5 h-5 text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">Explore All Destinations</div>
                      <div className="text-xs text-gray-500">Guides for Delhi, Mumbai, Kolkata & more</div>
                    </div>
                  </Link>
                  <div className="px-3 py-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    Featured Hubs
                  </div>
                  <div className="grid grid-cols-2 gap-1 px-2 pb-1">
                    <Link href="/destinations/new-delhi" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">New Delhi (NDLS)</Link>
                    <Link href="/destinations/mumbai" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">Mumbai (MMCT)</Link>
                    <Link href="/destinations/kolkata" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">Kolkata (HWH)</Link>
                    <Link href="/destinations/chennai" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">Chennai (MAS)</Link>
                    <Link href="/destinations/bengaluru" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">Bengaluru (SBC)</Link>
                    <Link href="/destinations/jaipur" className="text-xs text-gray-700 hover:text-[#C8102E] py-1">Jaipur (JP)</Link>
                  </div>
                </div>
              )}
            </div>

            {/* 3. OFFERS */}
            <Link
              href="/offers"
              className={`px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                pathname === '/offers' ? 'text-[#C8102E] bg-rose-50/70' : 'text-gray-700 hover:text-[#C8102E] hover:bg-gray-50'
              }`}
            >
              OFFERS
            </Link>

            {/* 4. SERVICES */}
            <Link
              href="/services"
              className={`px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                pathname === '/services' ? 'text-[#C8102E] bg-rose-50/70' : 'text-gray-700 hover:text-[#C8102E] hover:bg-gray-50'
              }`}
            >
              SERVICES
            </Link>

            {/* 5. MANAGE BOOKING */}
            <div className="relative">
              <button
                type="button"
                onClick={() => toggleDropdown('manage')}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-md text-sm font-semibold transition ${
                  pathname.startsWith('/bookings') || pathname.startsWith('/pnr-status') || activeDropdown === 'manage'
                    ? 'text-[#C8102E] bg-rose-50/70'
                    : 'text-gray-700 hover:text-[#C8102E] hover:bg-gray-50'
                }`}
              >
                <span>MANAGE BOOKING</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${activeDropdown === 'manage' ? 'rotate-180 text-[#C8102E]' : 'text-gray-400'}`} />
              </button>

              {activeDropdown === 'manage' && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <Link
                    href="/pnr-status"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <Search className="w-5 h-5 text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">PNR Status Enquiry</div>
                      <div className="text-xs text-gray-500">Live booking status & ticket lookup</div>
                    </div>
                  </Link>
                  <Link
                    href="/bookings"
                    className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-rose-50/50 transition group"
                  >
                    <Ticket className="w-5 h-5 text-[#C8102E] mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900 group-hover:text-[#C8102E]">My Bookings</div>
                      <div className="text-xs text-gray-500">Manage journeys & cancellations</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* Admin Portal Direct Link if Admin */}
            {isAdmin && (
              <Link
                href="/admin"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition ml-2 ${
                  pathname.startsWith('/admin')
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                ADMIN PORTAL
              </Link>
            )}
          </nav>

          {/* Right Header Controls (Auth & Currency) */}
          <div className="hidden lg:flex items-center space-x-3">
            <div className="text-xs font-semibold px-2.5 py-1 bg-gray-100 text-gray-600 rounded-md border border-gray-200">
              EN • INR (₹)
            </div>

            {loading ? (
              <div className="w-24 h-9 bg-gray-100 animate-pulse rounded-lg" />
            ) : user ? (
              <div className="flex items-center gap-2">
                <Link
                  href="/bookings"
                  className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-800 transition"
                >
                  <UserIcon className="w-4 h-4 text-[#C8102E]" />
                  <span className="font-semibold max-w-[120px] truncate">{user.full_name}</span>
                </Link>
                <button
                  onClick={logout}
                  title="Sign out"
                  className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-xs font-bold text-gray-700 hover:text-[#C8102E] px-3 py-2 rounded-lg hover:bg-gray-50 transition"
                >
                  SIGN IN
                </Link>
                <Link
                  href="/register"
                  className="text-xs font-bold bg-[#C8102E] hover:bg-[#A50F27] text-white px-4 py-2 rounded-lg shadow-sm transition"
                >
                  REGISTER
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-200 px-4 pt-3 pb-6 space-y-3 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 gap-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <Train className="w-4 h-4 text-[#C8102E]" />
              Home / Search
            </Link>
            <Link
              href="/trains"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <Search className="w-4 h-4 text-[#C8102E]" />
              Find Trains
            </Link>
            <Link
              href="/destinations"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <MapPin className="w-4 h-4 text-[#C8102E]" />
              Destinations & Map
            </Link>
            <Link
              href="/offers"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <Tag className="w-4 h-4 text-[#C8102E]" />
              Offers & Promotions
            </Link>
            <Link
              href="/services"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <HelpCircle className="w-4 h-4 text-[#C8102E]" />
              Services & Policies
            </Link>
            <Link
              href="/pnr-status"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <Ticket className="w-4 h-4 text-[#C8102E]" />
              PNR Status Enquiry
            </Link>
            <Link
              href="/bookings"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-gray-800 hover:bg-rose-50 hover:text-[#C8102E]"
            >
              <CalendarCheck className="w-4 h-4 text-[#C8102E]" />
              Manage Bookings
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-amber-800 bg-amber-50"
              >
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                Admin Portal
              </Link>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100">
            {user ? (
              <div className="space-y-3">
                <div className="px-3 text-xs text-gray-500">
                  Signed in as <span className="font-bold text-gray-900">{user.full_name}</span> ({user.email})
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="w-full text-left px-3 py-2 text-rose-600 text-sm font-semibold hover:bg-rose-50 rounded-lg transition"
                >
                  Log Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-center py-2.5 bg-[#C8102E] text-white rounded-lg text-sm font-semibold shadow-sm"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
