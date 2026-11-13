'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import { CheckCircle2, Printer, Train, Ticket, ArrowRight, ShieldCheck, QrCode } from 'lucide-react';

export default function ConfirmationPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/bookings/${bookingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.error || 'Failed to load booking');
        } else {
          setBooking(data.booking);
        }
      })
      .catch((err) => {
        console.error('Error fetching booking:', err);
        setError('Network error');
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center text-slate-500 font-medium">
        Generating official simulation ticket...
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl space-y-3">
          <h2 className="text-lg font-bold text-rose-900">{error || 'Booking not found'}</h2>
          <Link
            href="/"
            className="inline-block px-4 py-2 bg-rail-navy text-white text-xs font-semibold rounded-lg"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Success banner (screen only) */}
      <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-emerald-900">
              Booking Confirmed & Payment Captured!
            </h1>
            <p className="text-xs text-emerald-700">
              Your electronic reservation slip is issued with PNR{' '}
              <span className="font-mono font-bold">{booking.pnr}</span>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-rail-navy hover:bg-rail-navy/90 text-white text-xs font-bold rounded-lg shadow transition"
          >
            <Printer className="w-4 h-4" />
            Print E-Ticket
          </button>
        </div>
      </div>

      {/* Official Simulation Ticket Document */}
      <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-lg overflow-hidden text-slate-900">
        {/* Ticket Header */}
        <div className="bg-rail-navy text-white p-6 border-b-4 border-amber-400">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-xl bg-rail-blue flex items-center justify-center text-amber-400">
                <Train className="w-7 h-7" />
              </div>
              <div>
                <span className="text-xl font-black tracking-wider uppercase">
                  RailReserve Simulation System
                </span>
                <span className="block text-xs text-slate-300 font-medium">
                  Electronic Reservation Slip (ERS) • Valid with Government Photo ID
                </span>
              </div>
            </div>

            <div className="text-right sm:text-right">
              <span className="block text-[10px] text-slate-300 uppercase tracking-widest font-semibold">
                Booking Reference (PNR)
              </span>
              <span className="font-mono text-2xl font-black tracking-wider text-amber-400">
                {booking.pnr}
              </span>
            </div>
          </div>
        </div>

        {/* Train & Journey Meta Grid */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-500 uppercase font-semibold text-[10px] block">Train Number & Name</span>
            <span className="font-bold text-slate-900 block mt-0.5">
              {booking.train_number} - {booking.train_name}
            </span>
          </div>
          <div>
            <span className="text-slate-500 uppercase font-semibold text-[10px] block">Date of Journey</span>
            <span className="font-bold text-slate-900 block mt-0.5">{booking.journey_date}</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase font-semibold text-[10px] block">Class / Quota</span>
            <span className="font-bold text-slate-900 block mt-0.5">Sleeper (SL) / General</span>
          </div>
          <div>
            <span className="text-slate-500 uppercase font-semibold text-[10px] block">Reservation Status</span>
            <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
              {booking.booking_status}
            </span>
          </div>
        </div>

        {/* Station Journey Flow */}
        <div className="p-6 border-b border-slate-200">
          <div className="grid grid-cols-3 gap-2 text-center items-center max-w-xl mx-auto">
            <div className="text-left">
              <span className="text-xl font-black text-slate-900 block">
                {formatTime12h(booking.departure_time || '')}
              </span>
              <span className="text-sm font-bold text-slate-700 block">{booking.source_station_name}</span>
              <span className="text-xs font-mono font-semibold text-slate-500">
                ({booking.source_station_code})
              </span>
            </div>

            <div className="flex flex-col items-center">
              <span className="text-xs font-semibold text-slate-500">{booking.formatted_duration}</span>
              <div className="w-full relative flex items-center justify-center my-1.5">
                <div className="w-full h-0.5 bg-slate-300" />
                <ArrowRight className="w-4 h-4 text-slate-500 absolute" />
              </div>
              {booking.is_next_day && (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                  +1 Day Arrival
                </span>
              )}
            </div>

            <div className="text-right">
              <span className="text-xl font-black text-slate-900 block">
                {formatTime12h(booking.arrival_time || '')}
              </span>
              <span className="text-sm font-bold text-slate-700 block">{booking.destination_station_name}</span>
              <span className="text-xs font-mono font-semibold text-slate-500">
                ({booking.destination_station_code})
              </span>
            </div>
          </div>
        </div>

        {/* Passenger Table */}
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            Passenger Details & Coach Allocation
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-semibold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3">#</th>
                  <th className="py-2 px-3">Passenger Name</th>
                  <th className="py-2 px-3">Age</th>
                  <th className="py-2 px-3">Gender</th>
                  <th className="py-2 px-3">Coach & Berth</th>
                  <th className="py-2 px-3">Booking Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {booking.passengers?.map((p, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/80">
                    <td className="py-2.5 px-3 font-semibold text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{p.passenger_name}</td>
                    <td className="py-2.5 px-3 text-slate-600">{p.age} Yrs</td>
                    <td className="py-2.5 px-3 text-slate-600 capitalize">{p.gender.toLowerCase()}</td>
                    <td className="py-2.5 px-3 font-mono font-bold text-rail-blue">
                      S3-{((booking.booking_id * 3 + idx + 12) % 72) + 1} (MB)
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        CNF (Confirmed)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment & Audit Footer */}
        <div className="p-6 bg-slate-50 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs items-center">
          <div className="space-y-1">
            <div className="flex justify-between max-w-xs text-slate-600">
              <span>Total Ticket Fare:</span>
              <span className="font-bold text-slate-900">₹{booking.total_amount}</span>
            </div>
            <div className="flex justify-between max-w-xs text-slate-600">
              <span>Payment Gateway:</span>
              <span className="font-semibold text-slate-800">Razorpay Test Mode</span>
            </div>
            {booking.payment?.provider_order_id && (
              <div className="flex justify-between max-w-xs text-slate-500 text-[11px] font-mono">
                <span>Order ID:</span>
                <span>{booking.payment.provider_order_id}</span>
              </div>
            )}
          </div>

          <div className="flex sm:justify-end items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] font-mono text-slate-400 block">Digital Verification Hash</span>
              <span className="text-xs font-mono font-bold text-slate-600">
                VERIFIED-SECURE-SHA256
              </span>
            </div>
            <div className="w-16 h-16 bg-white border border-slate-300 rounded flex items-center justify-center p-1">
              <QrCode className="w-12 h-12 text-slate-800" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons (screen only) */}
      <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 no-print">
        <Link
          href="/bookings"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-rail-navy"
        >
          <Ticket className="w-4 h-4" /> Go to My Bookings
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-rail-dark text-xs font-bold rounded-lg shadow transition"
        >
          Book Another Ticket
        </Link>
      </div>
    </div>
  );
}
