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
      <div className="py-16 text-center text-slate-500 font-medium">
        Loading real-time operational metrics...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl text-rose-800 text-xs">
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
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            ₹{metrics.total_revenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Captured Razorpay Payments
          </div>
        </div>

        {/* Total Bookings */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Confirmed Bookings
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-rail-blue flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">
            {metrics.confirmed_bookings}{' '}
            <span className="text-xs font-normal text-slate-400">/ {metrics.total_bookings} total</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {metrics.cancelled_bookings} cancelled • {metrics.pending_bookings} pending holds
          </div>
        </div>

        {/* Active Trains */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Scheduled Trains
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Train className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{metrics.total_trains}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Across {metrics.total_stations} networked stations
          </div>
        </div>

        {/* Registered Users */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Passengers Registered
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{metrics.total_users}</div>
          <div className="text-[11px] text-slate-500 mt-1">Verified passenger accounts</div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Recent Booking Transactions</h2>
            <p className="text-xs text-slate-500">Live booking events from MySQL database</p>
          </div>
          <Link
            href="/admin/bookings"
            className="text-xs font-semibold text-rail-blue hover:underline flex items-center gap-1"
          >
            View All Bookings <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">PNR</th>
                <th className="py-2.5 px-3">Passenger & Email</th>
                <th className="py-2.5 px-3">Train & Route</th>
                <th className="py-2.5 px-3">Travel Date</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recent_bookings.map((b: any) => (
                <tr key={b.booking_id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3 font-mono font-bold text-slate-900">{b.pnr}</td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900">{b.user_name}</div>
                    <div className="text-[11px] text-slate-400">{b.user_email}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-800">{b.train_name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {b.source_code} → {b.destination_code}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-600 font-medium">
                    {new Date(b.journey_date).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">₹{b.total_amount}</td>
                  <td className="py-3 px-3">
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
                        PENDING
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
