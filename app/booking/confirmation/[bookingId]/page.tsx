'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import BookingStepper from '@/components/BookingStepper';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import {
  CheckCircle2,
  Printer,
  Train,
  Ticket,
  ArrowRight,
  ShieldCheck,
  QrCode,
  Calendar,
  Clock,
  MapPin,
  Users,
  Download
} from 'lucide-react';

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
        setError('Network error loading ticket');
      })
      .finally(() => setLoading(false));
  }, [bookingId]);

  if (loading) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={4} />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="w-12 h-12 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-600">Generating digital electronic reservation slip...</p>
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={4} />
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="bg-white border border-rose-200 p-8 rounded-3xl shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-gray-900">{error || 'Booking not found'}</h2>
            <Link
              href="/"
              className="inline-block px-6 py-2.5 bg-[#C8102E] text-white text-xs font-bold rounded-xl"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* 4-Step Progress Indicator (Step 4 - Completed) */}
      <BookingStepper currentStep={4} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Success Banner (Screen Only) */}
        <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-4 no-print shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 flex-shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-black text-emerald-950">
                Reservation Confirmed & Capacity Locked!
              </h1>
              <p className="text-xs text-emerald-800 mt-0.5">
                Official Electronic Reservation Slip (ERS) issued with PNR{' '}
                <span className="font-mono font-bold text-emerald-900 bg-emerald-100 px-2 py-0.5 rounded">
                  {booking.pnr}
                </span>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition"
            >
              <Printer className="w-4 h-4" />
              Print E-Ticket
            </button>
            <Link
              href="/bookings"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-bold rounded-xl transition"
            >
              My Bookings
            </Link>
          </div>
        </div>

        {/* ========================================================
            OFFICIAL ELECTRONIC RESERVATION SLIP (ERS)
            ======================================================== */}
        <div className="bg-white rounded-3xl border border-gray-300 shadow-xl overflow-hidden text-gray-900 print:border-none print:shadow-none">
          {/* Ticket Header */}
          <div className="bg-[#202124] text-white p-6 sm:p-8 border-b-4 border-[#C8102E]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#C8102E] flex items-center justify-center text-white shadow-md">
                  <Train className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black tracking-tight text-white uppercase">
                      RailReserve Express
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 text-white">
                      ERS
                    </span>
                  </div>
                  <span className="block text-xs text-gray-300 font-medium mt-0.5">
                    Electronic Reservation Slip • Valid with Government Photo Identity Proof
                  </span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="block text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  Reservation Locator (PNR)
                </span>
                <span className="font-mono text-2xl font-black tracking-wider text-rose-300">
                  {booking.pnr}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Meta Grid */}
          <div className="p-6 bg-gray-50 border-b border-gray-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-gray-400 uppercase font-bold text-[10px] block">Train Number & Name</span>
              <span className="font-bold text-gray-900 block mt-0.5">
                #{booking.train_number} — {booking.train_name}
              </span>
            </div>
            <div>
              <span className="text-gray-400 uppercase font-bold text-[10px] block">Journey Date</span>
              <span className="font-bold text-gray-900 block mt-0.5">{booking.journey_date}</span>
            </div>
            <div>
              <span className="text-gray-400 uppercase font-bold text-[10px] block">Class / Quota</span>
              <span className="font-bold text-gray-900 block mt-0.5">Standard AC / General</span>
            </div>
            <div>
              <span className="text-gray-400 uppercase font-bold text-[10px] block">Booking Status</span>
              <span className="inline-block mt-0.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                {booking.booking_status}
              </span>
            </div>
          </div>

          {/* Station Departure & Arrival Flow */}
          <div className="p-8 border-b border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center items-center max-w-2xl mx-auto">
              <div className="text-left">
                <span className="text-2xl font-black text-gray-900 block">
                  {formatTime12h(booking.departure_time || '')}
                </span>
                <span className="text-sm font-bold text-gray-800 block">
                  {booking.source_station_name}
                </span>
                <span className="text-xs font-mono font-bold text-[#C8102E]">
                  ({booking.source_station_code})
                </span>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-xs font-bold text-gray-500 mb-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#C8102E]" />
                  {booking.formatted_duration || 'Scheduled'}
                </span>
                <div className="w-full flex items-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" />
                  <div className="flex-1 h-0.5 bg-gray-300 relative">
                    <Train className="w-4 h-4 text-[#C8102E] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-0.5" />
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full bg-gray-900" />
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 mt-1 uppercase">
                  Confirmed Non-Stop
                </span>
              </div>

              <div className="text-right">
                <div className="text-2xl font-black text-gray-900 flex items-center justify-end gap-1">
                  {formatTime12h(booking.arrival_time || '')}
                  {booking.is_next_day && (
                    <span className="text-xs font-bold text-[#C8102E] align-top">+1d</span>
                  )}
                </div>
                <span className="text-sm font-bold text-gray-800 block">
                  {booking.destination_station_name}
                </span>
                <span className="text-xs font-mono font-bold text-[#C8102E]">
                  ({booking.destination_station_code})
                </span>
              </div>
            </div>
          </div>

          {/* Passenger Manifest Table */}
          <div className="p-6 sm:p-8 border-b border-gray-200">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#C8102E]" />
              Passenger Manifest Details ({booking.passengers?.length || 0})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-gray-200 rounded-xl overflow-hidden">
                <thead className="bg-gray-100 text-gray-700 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Passenger Name</th>
                    <th className="py-3 px-4">Age / Gender</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Coach / Seat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 font-medium">
                  {booking.passengers?.map((p, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/80">
                      <td className="py-3 px-4 font-mono font-bold text-gray-400">{idx + 1}</td>
                      <td className="py-3 px-4 font-bold text-gray-900">{p.passenger_name}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {p.age} yrs / {p.gender}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          CONFIRMED (CNF)
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-gray-800">
                        B{Math.floor(idx / 8) + 1} / {(idx % 72) + 1} (UB)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment & QR Barcode Section */}
          <div className="p-6 sm:p-8 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
            <div className="space-y-1.5 text-xs text-gray-600">
              <div className="font-bold text-gray-900 uppercase tracking-wider text-[11px] mb-2">
                Payment Verification Record
              </div>
              <div>
                Payment Provider: <strong className="text-gray-800">RAZORPAY (TEST GATEWAY)</strong>
              </div>
              {booking.payment?.provider_payment_id && (
                <div className="font-mono">
                  Payment ID: <span className="text-gray-900">{booking.payment.provider_payment_id}</span>
                </div>
              )}
              {booking.payment?.provider_order_id && (
                <div className="font-mono">
                  Order ID: <span className="text-gray-900">{booking.payment.provider_order_id}</span>
                </div>
              )}
              <div>
                Total Fare Paid: <strong className="text-gray-900 text-sm">₹{booking.total_amount}</strong> (INR)
              </div>
            </div>

            {/* Stylized QR Code Mockup for E-Ticket Validation */}
            <div className="p-3 bg-white border border-gray-200 rounded-2xl flex flex-col items-center shadow-sm">
              <QrCode className="w-20 h-20 text-gray-900" />
              <span className="text-[9px] font-mono font-bold text-gray-500 mt-1 uppercase">
                Scan for ERS Proof
              </span>
            </div>
          </div>

          {/* Bottom Security Notice */}
          <div className="p-4 bg-gray-100 border-t border-gray-200 text-[11px] text-gray-500 text-center">
            This document is electronically generated and holds legal standing for railway passenger inspection. Carry original photo identity (Aadhaar, Passport, or Voter ID) during journey.
          </div>
        </div>

        {/* Post-Booking Action Links (Screen Only) */}
        <div className="mt-8 flex flex-wrap justify-between items-center gap-4 no-print text-xs">
          <Link
            href="/"
            className="text-gray-600 hover:text-gray-900 font-bold flex items-center gap-1"
          >
            ← Book Another Journey
          </Link>
          <Link
            href="/destinations"
            className="text-[#C8102E] hover:underline font-bold flex items-center gap-1"
          >
            Discover More Indian Destinations →
          </Link>
        </div>
      </div>
    </div>
  );
}
