'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthContext';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import {
  Ticket,
  Train,
  Clock,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Printer,
  Ban,
  Search,
  Calendar,
  CreditCard,
  QrCode
} from 'lucide-react';

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'confirmed' | 'cancelled'>('all');

  // Cancel dialog state
  const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState('');

  const fetchBookings = async (currentFilter: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/bookings?filter=${currentFilter}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load bookings');
      } else {
        setBookings(data.bookings);
      }
    } catch (err: any) {
      setError('Network error loading bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/bookings');
      return;
    }
    if (user) {
      fetchBookings(filter);
    }
  }, [user, authLoading, filter, router]);

  const handleCancelBooking = async () => {
    if (!cancelModalBooking) return;
    setCancelling(true);
    try {
      const res = await fetch(`/api/bookings/${cancelModalBooking.booking_id}/cancel`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Cancellation failed');
      } else {
        setCancelSuccessMsg('Booking cancelled successfully. Capacity has been returned to general inventory.');
        setCancelModalBooking(null);
        fetchBookings(filter);
      }
    } catch (err: any) {
      alert('Network error while cancelling');
    } finally {
      setCancelling(false);
    }
  };

  if (authLoading || (loading && bookings.length === 0)) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <div className="max-w-5xl mx-auto px-4 py-24 text-center">
          <div className="w-12 h-12 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-600">Retrieving your railway reservations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Page Header */}
        <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" />
              <span className="text-[11px] font-bold text-[#C8102E] uppercase tracking-wider">
                PASSENGER DASHBOARD
              </span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-2.5">
              <Ticket className="w-7 h-7 text-[#C8102E]" />
              My Bookings & Digital Tickets
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Manage your confirmed journeys, retrieve electronic reservation slips, or cancel seats.
            </p>
          </div>

          <Link
            href="/#search-panel"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition"
          >
            <Search className="w-4 h-4" />
            Book New Journey
          </Link>
        </div>

        {/* Cancellation Success Feedback */}
        {cancelSuccessMsg && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {cancelSuccessMsg}
            </div>
            <button
              onClick={() => setCancelSuccessMsg('')}
              className="text-emerald-900 font-bold hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Trenitalia Filter Tabs */}
        <div className="flex border-b border-gray-200 mb-8 text-xs font-bold space-x-2 sm:space-x-4 overflow-x-auto">
          {[
            { key: 'all', label: 'All Bookings' },
            { key: 'upcoming', label: 'Upcoming Journeys' },
            { key: 'confirmed', label: 'Confirmed' },
            { key: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`pb-3 px-3 transition relative whitespace-nowrap ${
                filter === tab.key
                  ? 'text-[#C8102E] border-b-2 border-[#C8102E]'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Empty State */}
        {!loading && bookings.length === 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 p-12 text-center space-y-4 shadow-sm">
            <Train className="w-12 h-12 text-gray-300 mx-auto" />
            <h3 className="text-xl font-bold text-gray-900">No bookings found</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              You do not have any reservations under the &quot;{filter}&quot; filter. Explore destinations and book your next journey!
            </p>
            <Link
              href="/#search-panel"
              className="inline-block mt-2 px-6 py-2.5 bg-[#C8102E] text-white rounded-xl text-xs font-bold hover:bg-[#A50F27] transition"
            >
              Search Trains Now
            </Link>
          </div>
        )}

        {/* Bookings List */}
        <div className="space-y-6">
          {bookings.map((booking) => {
            const isConfirmed = booking.booking_status === 'CONFIRMED';
            const isPending = booking.booking_status === 'PENDING_PAYMENT';
            const isCancelled = booking.booking_status === 'CANCELLED';

            return (
              <div
                key={booking.booking_id}
                className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-md transition overflow-hidden p-6 sm:p-7"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-gray-100 gap-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-black text-gray-900 bg-gray-100 px-3 py-1 rounded-xl border border-gray-200">
                      PNR: {booking.pnr}
                    </span>
                    <span className="text-xs font-bold text-gray-400">
                      Booked on {new Date(booking.booking_date).toLocaleDateString()}
                    </span>
                  </div>

                  <div>
                    {isConfirmed && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        CONFIRMED
                      </span>
                    )}
                    {isPending && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                        <Clock className="w-3.5 h-3.5" />
                        PENDING PAYMENT
                      </span>
                    )}
                    {isCancelled && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                        <XCircle className="w-3.5 h-3.5" />
                        CANCELLED
                      </span>
                    )}
                  </div>
                </div>

                {/* Body Row */}
                <div className="py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  {/* Train Identity */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-[#C8102E] border border-rose-200">
                        #{booking.train_number}
                      </span>
                      <h3 className="text-base font-black text-gray-900">
                        {booking.train_name}
                      </h3>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                      <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                      Journey Date: <strong className="text-gray-800">{booking.journey_date}</strong>
                    </div>
                  </div>

                  {/* Route Timeline */}
                  <div className="flex items-center gap-4 bg-gray-50 px-4 py-3 rounded-2xl border border-gray-100 text-xs">
                    <div className="text-left">
                      <div className="font-black text-sm text-gray-900">
                        {booking.departure_time ? formatTime12h(booking.departure_time) : ''}
                      </div>
                      <div className="font-bold text-gray-700">{booking.source_station_name}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#C8102E] flex-shrink-0" />
                    <div className="text-right">
                      <div className="font-black text-sm text-gray-900">
                        {booking.arrival_time ? formatTime12h(booking.arrival_time) : ''}
                      </div>
                      <div className="font-bold text-gray-700">{booking.destination_station_name}</div>
                    </div>
                  </div>

                  {/* Fare & Passenger count */}
                  <div className="text-left md:text-right">
                    <div className="text-xl font-black text-gray-900">
                      ₹{booking.total_amount}
                    </div>
                    <div className="text-xs text-gray-500">
                      {booking.passenger_count || 1} {(booking.passenger_count || 1) === 1 ? 'Passenger' : 'Passengers'}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-gray-400 font-medium">
                    ID: #{booking.booking_id}
                  </div>

                  <div className="flex items-center gap-2">
                    {isConfirmed && (
                      <>
                        <Link
                          href={`/booking/confirmation/${booking.booking_id}`}
                          className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition flex items-center gap-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          View Digital Ticket
                        </Link>
                        <button
                          type="button"
                          onClick={() => setCancelModalBooking(booking)}
                          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition flex items-center gap-1.5"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          Cancel Booking
                        </button>
                      </>
                    )}

                    {isPending && (
                      <Link
                        href={`/payment/${booking.booking_id}`}
                        className="px-5 py-2 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold rounded-xl shadow transition flex items-center gap-1.5"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        Complete Payment
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cancellation Confirmation Modal */}
        {cancelModalBooking && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                <Ban className="w-6 h-6" />
              </div>

              <div>
                <h3 className="text-xl font-black text-gray-900">
                  Confirm Booking Cancellation?
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Are you sure you want to cancel reservation <strong className="text-gray-900 font-mono">#{cancelModalBooking.pnr}</strong>? Your held seats will be immediately released back to other travellers.
                </p>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-1">
                <div>Train: <strong>{cancelModalBooking.train_name}</strong></div>
                <div>Journey Date: <strong>{cancelModalBooking.journey_date}</strong></div>
                <div>Amount: <strong>₹{cancelModalBooking.total_amount}</strong></div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setCancelModalBooking(null)}
                  className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition"
                >
                  Keep Reservation
                </button>
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={handleCancelBooking}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl transition shadow"
                >
                  {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
