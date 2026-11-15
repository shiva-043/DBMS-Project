'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import {
  Search,
  Train,
  ArrowRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Printer,
  Clock,
  Calendar,
  CreditCard,
  QrCode
} from 'lucide-react';

function PnrContent() {
  const searchParams = useSearchParams();
  const initialPnr = searchParams.get('pnr') || '';

  const [pnrInput, setPnrInput] = useState(initialPnr);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const lookupPnr = async (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setBooking(null);

    try {
      const res = await fetch(`/api/pnr/${trimmed}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'PNR locator not found or invalid');
      } else {
        setBooking(data.booking);
      }
    } catch (err: any) {
      setError('Network error while looking up PNR');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPnr) {
      lookupPnr(initialPnr);
    }
  }, [initialPnr]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    lookupPnr(pnrInput);
  };

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-[#C8102E] text-xs font-bold uppercase tracking-wider border border-rose-200">
            <QrCode className="w-3.5 h-3.5" />
            LIVE RESERVATION LOOKUP
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            PNR Status & Journey Enquiry
          </h1>
          <p className="text-xs text-gray-500">
            Enter your unique alphanumeric reservation reference to view your live confirmation status, journey timeline, and passenger chart.
          </p>
        </div>

        {/* PNR Search Card */}
        <div className="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-8 shadow-sm max-w-xl mx-auto mb-8">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-2">
                10-Character PNR Reference Number
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. RR20261115"
                  maxLength={15}
                  value={pnrInput}
                  onChange={(e) => setPnrInput(e.target.value)}
                  className="flex-1 px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-base font-mono font-bold tracking-widest text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:bg-white uppercase transition"
                  required
                />
                <button
                  type="submit"
                  disabled={loading || !pnrInput.trim()}
                  className="px-6 py-3 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold text-xs rounded-xl shadow transition active:scale-95 disabled:opacity-50"
                >
                  {loading ? 'Checking...' : 'Check Status'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Error State */}
        {error && (
          <div className="max-w-xl mx-auto bg-rose-50 border border-rose-200 p-4 rounded-2xl text-rose-800 text-xs flex items-center gap-2 mb-6 shadow-sm">
            <AlertCircle className="w-5 h-5 text-[#C8102E] flex-shrink-0" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Booking Result Card */}
        {booking && (
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xl overflow-hidden max-w-3xl mx-auto">
            {/* Header Banner */}
            <div className="bg-[#202124] text-white p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b-4 border-[#C8102E]">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  BOOKING REFERENCE (PNR)
                </span>
                <div className="font-mono text-2xl font-black text-rose-300">
                  {booking.pnr}
                </div>
              </div>

              <div>
                {booking.booking_status === 'CONFIRMED' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" /> CONFIRMED (CNF)
                  </span>
                )}
                {booking.booking_status === 'CANCELLED' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                    <XCircle className="w-4 h-4" /> CANCELLED
                  </span>
                )}
                {booking.booking_status === 'PENDING_PAYMENT' && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    <Clock className="w-4 h-4" /> PENDING PAYMENT
                  </span>
                )}
              </div>
            </div>

            {/* Journey Meta Grid */}
            <div className="p-6 border-b border-gray-100 bg-gray-50/70 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Train</span>
                <span className="font-bold text-gray-900 block mt-0.5">
                  #{booking.train_number} — {booking.train_name}
                </span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Date of Journey</span>
                <span className="font-bold text-gray-900 block mt-0.5">{booking.journey_date}</span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Departure</span>
                <span className="font-bold text-gray-900 block mt-0.5">
                  {booking.departure_time ? formatTime12h(booking.departure_time) : ''} ({booking.source_station_code})
                </span>
              </div>
              <div>
                <span className="text-gray-400 uppercase font-bold text-[10px] block">Arrival</span>
                <span className="font-bold text-gray-900 block mt-0.5">
                  {booking.arrival_time ? formatTime12h(booking.arrival_time) : ''} ({booking.destination_station_code})
                </span>
              </div>
            </div>

            {/* Passenger Manifest */}
            <div className="p-6 sm:p-8">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-4">
                Passenger Reservation Chart ({booking.passengers?.length || 0})
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
                  <thead className="bg-gray-100 text-gray-700 font-bold uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-4">#</th>
                      <th className="py-2.5 px-4">Passenger Name</th>
                      <th className="py-2.5 px-4">Age / Gender</th>
                      <th className="py-2.5 px-4">Current Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 font-medium">
                    {booking.passengers?.map((p, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/60">
                        <td className="py-2.5 px-4 font-mono font-bold text-gray-400">{idx + 1}</td>
                        <td className="py-2.5 px-4 font-bold text-gray-900">{p.passenger_name}</td>
                        <td className="py-2.5 px-4 text-gray-600">
                          {p.age} yrs / {p.gender}
                        </td>
                        <td className="py-2.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {booking.booking_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Actions Footer */}
              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Total Fare: <strong className="text-gray-900">₹{booking.total_amount}</strong>
                </div>

                <Link
                  href={`/booking/confirmation/${booking.booking_id}`}
                  className="px-5 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  View Full Digital Slip
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PnrStatusPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 max-w-4xl mx-auto px-4 py-16 text-center text-gray-500 animate-pulse">
          Loading PNR Enquiry...
        </div>
      }
    >
      <PnrContent />
    </Suspense>
  );
}
