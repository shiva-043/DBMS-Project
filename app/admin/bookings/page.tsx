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
          <h2 className="text-xl font-black text-gray-900">Reservations & Payment Inspector</h2>
          <p className="text-xs text-gray-500">
            System-wide audit trail of booking states, passenger counts, and Razorpay transaction IDs
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-semibold text-gray-700 focus:ring-2 focus:ring-[#C8102E]"
          >
            <option value="ALL">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="PENDING_PAYMENT">Pending Payment</option>
          </select>

          <form onSubmit={handleSearchSubmit} className="flex gap-2 flex-1 sm:flex-initial">
            <input
              type="text"
              placeholder="Search PNR, email, train..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500 text-sm">Loading reservations log...</div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-200/90 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-700 uppercase text-[10px] font-bold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">PNR</th>
                  <th className="py-3 px-4">Passenger Account</th>
                  <th className="py-3 px-4">Train & Corridor</th>
                  <th className="py-3 px-4">Pax</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Payment Order & Status</th>
                  <th className="py-3 px-4">Reservation Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-gray-400">
                      No matching reservations recorded in database.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.booking_id} className="hover:bg-gray-50/70">
                      <td className="py-3.5 px-4 font-mono font-bold text-gray-900">{b.pnr}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-gray-900">{b.user_name}</div>
                        <div className="text-[11px] text-gray-400">{b.user_email}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-gray-900">
                          #{b.train_number} {b.train_name}
                        </div>
                        <div className="text-[11px] text-gray-500">
                          {b.source_station_code} ➔ {b.destination_station_code} • {b.journey_date}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-gray-700">{b.passenger_count}</td>
                      <td className="py-3.5 px-4 font-bold text-gray-900">₹{b.total_amount}</td>
                      <td className="py-3.5 px-4">
                        {b.provider_order_id ? (
                          <div>
                            <span className="font-mono text-[10px] text-gray-600 block">
                              {b.provider_order_id}
                            </span>
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-bold mt-0.5 ${
                                b.payment_status === 'SUCCESS'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {b.payment_status}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-[11px]">No order initiated</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {b.booking_status === 'CONFIRMED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            CONFIRMED
                          </span>
                        )}
                        {b.booking_status === 'PENDING_PAYMENT' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            PENDING
                          </span>
                        )}
                        {b.booking_status === 'CANCELLED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                            CANCELLED
                          </span>
                        )}
                        {b.booking_status === 'PAYMENT_FAILED' && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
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
