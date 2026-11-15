'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  Ticket,
  Train,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/metrics')
      .then((res) => res.json())
      .then((resData) => {
        if (!resData.success) {
          setError(resData.error || 'Failed to load metrics');
        } else {
          setData(resData);
        }
      })
      .catch((err) => {
        console.error('Error fetching admin metrics:', err);
        setError('Network error');
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm font-semibold text-gray-500">Loading operational database metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-rose-50 border border-rose-200 p-6 rounded-2xl text-rose-800 text-xs">
        {error || 'Unable to load metrics'}
      </div>
    );
  }

  const { metrics, recent_bookings } = data;

  return (
    <div className="space-y-8">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-gray-900">
            ₹{metrics.total_revenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Captured Razorpay Payments
          </div>
        </div>

        {/* Total Bookings */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Confirmed Bookings
            </span>
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-gray-900">
            {metrics.confirmed_bookings}{' '}
            <span className="text-xs font-normal text-gray-400">/ {metrics.total_bookings} total</span>
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            {metrics.cancelled_bookings} cancelled • {metrics.pending_bookings} pending holds
          </div>
        </div>

        {/* Active Trains */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Active Trains
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Train className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-gray-900">{metrics.total_trains}</div>
          <div className="text-[11px] text-gray-500 mt-1">
            Across {metrics.total_stations} networked railway stations
          </div>
        </div>

        {/* Registered Users */}
        <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Passenger Accounts
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-gray-900">{metrics.total_users}</div>
          <div className="text-[11px] text-gray-500 mt-1">Verified user registrations</div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-black text-gray-900">Recent Booking Transactions</h2>
            <p className="text-xs text-gray-500">Live booking records synced from MySQL database</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-bold text-[#C8102E] hover:underline flex items-center gap-1"
          >
            Inspect All Bookings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-700 uppercase text-[10px] font-bold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">PNR</th>
                <th className="py-3 px-4">Passenger & Contact</th>
                <th className="py-3 px-4">Train & Corridor</th>
                <th className="py-3 px-4">Journey Date</th>
                <th className="py-3 px-4">Pax / Fare</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-medium">
              {recent_bookings.map((b: any) => (
                <tr key={b.booking_id} className="hover:bg-gray-50/70">
                  <td className="py-3.5 px-4 font-mono font-bold text-gray-900">{b.pnr}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-gray-900">{b.user_name}</div>
                    <div className="text-gray-400 text-[11px]">{b.user_email}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-gray-900">{b.train_name}</div>
                    <div className="text-gray-500 text-[11px]">
                      {b.source_station_code} ➔ {b.destination_station_code}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-gray-700">{b.journey_date}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-gray-900">₹{b.total_amount}</div>
                    <div className="text-gray-400 text-[11px]">{b.passenger_count} pax</div>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
