'use client';

import React, { useState, useEffect } from 'react';
import type { Booking } from '@/types';
import { Search, Filter, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await fetch(`/api/admin/bookings?${params.toString()}`);
      const data = await res.json();
      if (data.bookings) setBookings(data.bookings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBookings();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Reservations & Payment Inspector</h2>
          <p className="text-xs text-slate-500">
            System-wide audit trail of booking states and Razorpay transaction IDs
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
          </select>

          <form onSubmit={handleSearchSubmit} className="flex gap-1.5 flex-1 sm:flex-initial">
            <input
              type="text"
              placeholder="Search PNR, email, train..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-rail-navy hover:bg-rail-navy/90 text-white text-xs font-bold rounded-lg transition"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500 text-sm">Loading reservations log...</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">PNR</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Train & Journey</th>
                  <th className="py-3 px-4">Pax</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Payment Order & Status</th>
                  <th className="py-3 px-4">Booking Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      No bookings matching query.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.booking_id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{b.pnr}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{b.user_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{b.user_email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{b.train_name}</div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {b.source_code} → {b.destination_code} • {b.journey_date}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {b.passenger_count}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">₹{b.total_amount}</td>
                      <td className="py-3.5 px-4 font-mono text-[11px]">
                        <div>{b.provider_order_id || 'N/A'}</div>
                        <div
                          className={`text-[10px] font-bold ${
                            b.payment_status === 'SUCCESS'
                              ? 'text-emerald-600'
                              : b.payment_status === 'FAILED'
                              ? 'text-rose-600'
                              : 'text-amber-600'
                          }`}
                        >
                          Payment: {b.payment_status || 'NOT INITIATED'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {b.booking_status === 'CONFIRMED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            CONFIRMED
                          </span>
                        )}
                        {b.booking_status === 'CANCELLED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                            CANCELLED
                          </span>
                        )}
                        {b.booking_status === 'PENDING_PAYMENT' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            PENDING HOLD
                          </span>
                        )}
                        {b.booking_status === 'PAYMENT_FAILED' && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            FAILED
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
