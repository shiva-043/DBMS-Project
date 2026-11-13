'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import { Search, Train, ArrowRight, CheckCircle2, XCircle, AlertCircle, Printer } from 'lucide-react';

export default function PnrStatusPage() {
  const [pnrInput, setPnrInput] = useState('');
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pnrInput.trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    setBooking(null);

    try {
      const res = await fetch(`/api/pnr/${trimmed}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'PNR not found or invalid');
      } else {
        setBooking(data.booking);
      }
    } catch (err: any) {
      setError('Network error while looking up PNR');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2 mb-8">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center justify-center gap-2">
          <Search className="w-7 h-7 text-amber-500" />
          PNR Enquiry & Status
        </h1>
        <p className="text-xs text-slate-500">
          Enter your 10-digit Passenger Name Record (PNR) number to inspect live reservation status and coach allocations.
        </p>
      </div>

      {/* PNR Search Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-xl mx-auto mb-8">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              10-Digit PNR Number
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. 8429103847"
                maxLength={15}
                value={pnrInput}
                onChange={(e) => setPnrInput(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-base font-mono tracking-widest text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy focus:bg-white uppercase transition"
                required
              />
              <button
                type="submit"
                disabled={loading || !pnrInput.trim()}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-rail-dark font-bold text-xs rounded-xl shadow transition active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Checking...' : 'Get Status'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Error State */}
      {error && (
        <div className="max-w-xl mx-auto bg-rose-50 border border-rose-200 p-4 rounded-xl text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Booking Result Card */}
      {booking && (
        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-md overflow-hidden max-w-3xl mx-auto">
          {/* Header Banner */}
          <div className="bg-rail-navy text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <span className="text-[10px] uppercase font-semibold text-slate-300 tracking-wider">
                PNR NUMBER
              </span>
              <div className="font-mono text-2xl font-black text-amber-400">{booking.pnr}</div>
            </div>

            <div>
              {booking.booking_status === 'CONFIRMED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  <CheckCircle2 className="w-4 h-4" /> CONFIRMED
                </span>
              )}
              {booking.booking_status === 'CANCELLED' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-400/30">
                  <XCircle className="w-4 h-4" /> CANCELLED
                </span>
              )}
              {booking.booking_status === 'PENDING_PAYMENT' && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  PENDING PAYMENT
                </span>
              )}
            </div>
          </div>

          {/* Journey Details */}
          <div className="p-6 border-b border-slate-200 bg-slate-50 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px] block">Train</span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {booking.train_number} - {booking.train_name}
              </span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px] block">Journey Date</span>
              <span className="font-bold text-slate-900 block mt-0.5">{booking.journey_date}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px] block">Origin</span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {booking.source_station_name} ({booking.source_station_code})
              </span>
            </div>
            <div>
              <span className="text-slate-400 uppercase font-semibold text-[10px] block">Destination</span>
              <span className="font-bold text-slate-900 block mt-0.5">
                {booking.destination_station_name} ({booking.destination_station_code})
              </span>
            </div>
          </div>

          {/* Passenger Chart */}
          <div className="p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              Passenger Reservation Chart
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Passenger Name</th>
                    <th className="py-2.5 px-3">Age / Gender</th>
                    <th className="py-2.5 px-3">Current Status</th>
                    <th className="py-2.5 px-3">Coach / Berth</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {booking.passengers?.map((p: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-semibold text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{p.passenger_name}</td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {p.age} Yrs / {p.gender}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            p.status === 'CNF'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-rail-blue">
                        {p.seat_number}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Footer */}
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
            <Link
              href={`/booking/confirmation/${booking.booking_id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-rail-navy hover:bg-rail-navy/90 text-white text-xs font-bold rounded-lg shadow transition"
            >
              <Printer className="w-3.5 h-3.5" />
              View Printable Ticket
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
