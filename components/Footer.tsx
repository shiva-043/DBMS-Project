import React from 'react';
import Link from 'next/link';
import { Train, ShieldAlert, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-rail-dark text-gray-300 pt-10 pb-6 border-t border-gray-800 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center space-x-2">
              <Train className="w-5 h-5 text-amber-400" />
              <span className="text-lg font-bold text-white tracking-wide">
                Rail<span className="text-amber-400">Reserve</span>
              </span>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Full-Stack Railway Reservation Simulation. Concurrency-safe seat locking, live inventory management, and integrated Razorpay test checkout.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="hover:text-amber-400 transition">
                  Search & Book Trains
                </Link>
              </li>
              <li>
                <Link href="/pnr-status" className="hover:text-amber-400 transition">
                  PNR Status Enquiry
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-amber-400 transition">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Demo Access */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Demo Accounts
            </h4>
            <div className="text-xs space-y-2 text-gray-400">
              <div className="bg-white/5 p-2 rounded border border-white/10">
                <span className="font-semibold text-amber-400">Admin:</span> admin@railway.com / admin123
              </div>
              <div className="bg-white/5 p-2 rounded border border-white/10">
                <span className="font-semibold text-amber-400">User:</span> user@railway.com / user123
              </div>
            </div>
          </div>

          {/* Simulation Notice */}
          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5 text-amber-400">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Notice & Disclaimer
            </h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              This is an academic DBMS simulation project. It operates in sandbox mode and does not book real Indian Railway tickets or process live financial transactions.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-white/10 text-center text-xs text-gray-400 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p>© {new Date().getFullYear()} RailReserve DBMS Project. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with Next.js, TypeScript, MySQL & Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  );
}
