import React from 'react';
import Link from 'next/link';
import { Train, ShieldAlert, ShieldCheck, Heart, Sparkles, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#202124] text-gray-300 pt-16 pb-12 border-t-4 border-[#C8102E] mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          {/* Brand Info (2 cols wide on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg bg-[#C8102E] flex items-center justify-center text-white shadow-md">
                <Train className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">
                Rail<span className="text-[#C8102E]">Reserve</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed max-w-sm">
              Premium Indian Railway Booking & Travel Platform inspired by the digital design architecture of Trenitalia. Powered by concurrency-safe seat locking, real-time inventory management, and integrated Razorpay checkout.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[11px] font-medium text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" />
                Row-Level Seat Locking
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[11px] font-medium text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                10-Minute Hold Expiry
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[11px] font-medium text-sky-400">
                HMAC-SHA256 Webhooks
              </span>
            </div>
          </div>

          {/* Quick Book & Routes */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-l-2 border-[#C8102E] pl-2">
              Book & Journeys
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/trains" className="text-gray-400 hover:text-white transition">
                  Search All Trains
                </Link>
              </li>
              <li>
                <Link href="/pnr-status" className="text-gray-400 hover:text-white transition">
                  PNR Status Lookup
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="text-gray-400 hover:text-white transition">
                  Manage My Bookings
                </Link>
              </li>
              <li>
                <Link href="/trains?from=1&to=2" className="text-gray-400 hover:text-white transition">
                  Delhi ⇄ Mumbai Rajdhani
                </Link>
              </li>
              <li>
                <Link href="/trains?from=3&to=4" className="text-gray-400 hover:text-white transition">
                  Howrah ⇄ Chennai Coromandel
                </Link>
              </li>
              <li>
                <Link href="/trains?from=4&to=5" className="text-gray-400 hover:text-white transition">
                  Chennai ⇄ Bengaluru Express
                </Link>
              </li>
            </ul>
          </div>

          {/* Destination Guides */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-l-2 border-[#C8102E] pl-2">
              Destinations
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/destinations" className="text-gray-400 hover:text-white transition">
                  Explore India Map
                </Link>
              </li>
              <li>
                <Link href="/destinations/new-delhi" className="text-gray-400 hover:text-white transition">
                  New Delhi (NDLS)
                </Link>
              </li>
              <li>
                <Link href="/destinations/mumbai" className="text-gray-400 hover:text-white transition">
                  Mumbai Central (MMCT)
                </Link>
              </li>
              <li>
                <Link href="/destinations/kolkata" className="text-gray-400 hover:text-white transition">
                  Howrah Kolkata (HWH)
                </Link>
              </li>
              <li>
                <Link href="/destinations/chennai" className="text-gray-400 hover:text-white transition">
                  Chennai Central (MAS)
                </Link>
              </li>
              <li>
                <Link href="/destinations/bengaluru" className="text-gray-400 hover:text-white transition">
                  KSR Bengaluru (SBC)
                </Link>
              </li>
            </ul>
          </div>

          {/* Services & Demo Notice */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-l-2 border-[#C8102E] pl-2">
              Services & Sandbox
            </h4>
            <ul className="space-y-2 text-xs mb-4">
              <li>
                <Link href="/offers" className="text-gray-400 hover:text-white transition">
                  Travel Offers & Inspiration
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-gray-400 hover:text-white transition">
                  Baggage & Ticket Policies
                </Link>
              </li>
              <li>
                <Link href="/services#faq" className="text-gray-400 hover:text-white transition">
                  Frequently Asked Questions
                </Link>
              </li>
            </ul>

            <div className="bg-white/5 p-3 rounded-lg border border-white/10 text-[11px] space-y-1.5">
              <div className="font-semibold text-rose-300">Sandbox Test Accounts:</div>
              <div className="text-gray-400"><span className="text-gray-200">Admin:</span> admin@railway.com / admin123</div>
              <div className="text-gray-400"><span className="text-gray-200">User:</span> user@railway.com / user123</div>
            </div>
          </div>
        </div>

        {/* Disclaimer Warning */}
        <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 mb-8 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong className="text-gray-200">Academic Railway Reservation Simulation:</strong> RailReserve operates in test mode. Real railway schedules and live payments are simulated via MySQL database records and Razorpay Test Mode. All seat reservations, holds, and PNR locators are tracked natively in your local database.
          </p>
        </div>

        {/* Copyright */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} RailReserve. Trenitalia-Inspired Indian Railway Experience.</p>
          <p className="flex items-center gap-1.5">
            Designed for Next.js 14 App Router, TypeScript & MySQL
          </p>
        </div>
      </div>
    </footer>
  );
}
