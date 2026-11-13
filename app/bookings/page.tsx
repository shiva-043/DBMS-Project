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
        setCancelSuccessMsg('Booking cancelled successfully and seats have been released.');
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
      <div className="max-w-5xl mx-auto px-4 py-16 text-center text-slate-500 font-medium">
        Loading your booking history...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Page Title */}
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Ticket className="w-6 h-6 text-amber-500" />
            My Bookings & Tickets
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review confirmed reservations, download tickets, or manage cancellations.
          </p>
        </div>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-rail-dark text-xs font-bold rounded-lg shadow transition"
        >
          <Search className="w-3.5 h-3.5 text-rail-dark" />
          Book New Ticket
        </Link>
      </div>

      {/* Cancellation Success Feedback */}
      {cancelSuccessMsg && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
          <span>{cancelSuccessMsg}</span>
          <button
            onClick={() => setCancelSuccessMsg('')}
            className="text-emerald-900 font-bold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 mb-6 text-xs font-semibold space-x-6">
        <button
          onClick={() => setFilter('all')}
          className={`pb-3 transition relative ${
            filter === 'all'
              ? 'text-rail-navy border-b-2 border-rail-navy font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          All Bookings
        </button>
        <button
          onClick={() => setFilter('upcoming')}
          className={`pb-3 transition relative ${
            filter === 'upcoming'
              ? 'text-rail-navy border-b-2 border-rail-navy font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming Journeys
        </button>
        <button
          onClick={() => setFilter('confirmed')}
          className={`pb-3 transition relative ${
            filter === 'confirmed'
              ? 'text-rail-navy border-b-2 border-rail-navy font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Confirmed
        </button>
        <button
          onClick={() => setFilter('cancelled')}
          className={`pb-3 transition relative ${
            filter === 'cancelled'
              ? 'text-rail-navy border-b-2 border-rail-navy font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          Cancelled
        </button>
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3">
          <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-slate-800">No Bookings Found</h2>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You don&apos;t have any reservations matching this filter.
          </p>
          <Link
            href="/"
            className="inline-block mt-2 px-4 py-2 bg-rail-navy text-white text-xs font-semibold rounded-lg hover:bg-rail-navy/90 transition shadow"
          >
            Search Trains
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.booking_id}
              className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm hover:shadow transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="text-left">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      PNR NUMBER
                    </span>
                    <span className="font-mono text-base font-black text-slate-900 tracking-wider">
                      {b.pnr}
                    </span>
                  </div>
                  <div className="h-6 w-px bg-slate-200" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                      BOOKED ON
                    </span>
                    <span className="text-xs font-semibold text-slate-700">
                      {new Date(b.booking_date).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Status Badge */}
                <div>
                  {b.booking_status === 'CONFIRMED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> CONFIRMED
                    </span>
                  )}
                  {b.booking_status === 'CANCELLED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                      <XCircle className="w-3.5 h-3.5" /> CANCELLED
                    </span>
                  )}
                  {b.booking_status === 'PENDING_PAYMENT' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3.5 h-3.5" /> PENDING PAYMENT
                    </span>
                  )}
                  {b.booking_status === 'PAYMENT_FAILED' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                      <AlertCircle className="w-3.5 h-3.5" /> PAYMENT FAILED / EXPIRED
                    </span>
                  )}
                </div>
              </div>

              {/* Train and Stations info */}
              <div className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                <div className="md:col-span-5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-rail-blue text-white">
                      #{b.train_number}
                    </span>
                    <h2 className="text-sm font-bold text-slate-900">{b.train_name}</h2>
                  </div>
                  <div className="text-xs text-slate-500">
                    Journey Date:{' '}
                    <span className="font-semibold text-slate-800">{b.journey_date}</span> •{' '}
                    {b.passenger_count} Passenger(s)
                  </div>
                </div>

                <div className="md:col-span-4 flex items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block">{formatTime12h(b.departure_time || '')}</span>
                    <span className="font-mono text-slate-600 text-[11px] font-semibold">{b.source_station_code}</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-[10px] text-slate-400">{b.formatted_duration}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 block">{formatTime12h(b.arrival_time || '')}</span>
                    <span className="font-mono text-slate-600 text-[11px] font-semibold">{b.destination_station_code}</span>
                  </div>
                </div>

                <div className="md:col-span-3 text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">Total Fare</span>
                  <span className="text-base font-black text-slate-900">₹{b.total_amount}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3 text-xs">
                {b.booking_status === 'CONFIRMED' && (
                  <>
                    <button
                      onClick={() => setCancelModalBooking(b)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition font-semibold"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Cancel Booking
                    </button>
                    <Link
                      href={`/booking/confirmation/${b.booking_id}`}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-rail-navy hover:bg-rail-navy/90 text-white rounded-lg transition font-semibold shadow-sm"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      View / Print Ticket
                    </Link>
                  </>
                )}

                {b.booking_status === 'PENDING_PAYMENT' && (
                  <Link
                    href={`/payment/${b.booking_id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-rail-dark font-bold rounded-lg transition shadow-sm"
                  >
                    Resume Payment
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
                <Ban className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Cancel Reservation?</h3>
                <p className="text-xs text-slate-500">PNR: {cancelModalBooking.pnr}</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to cancel this ticket for{' '}
              <span className="font-semibold text-slate-900">{cancelModalBooking.train_name}</span>?
              Your confirmed seats will be released immediately and returned to the public booking pool.
            </p>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Original Fare Paid:</span>
                <span className="font-bold text-slate-900">₹{cancelModalBooking.total_amount}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Simulated Refund:</span>
                <span className="font-bold text-emerald-600">₹{cancelModalBooking.total_amount}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalBooking(null)}
                disabled={cancelling}
                className="px-4 py-2 border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleCancelBooking}
                disabled={cancelling}
                className="px-4 py-2 bg-rose-600 text-white text-xs font-bold rounded-lg hover:bg-rose-700 transition disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
