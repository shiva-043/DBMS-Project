'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import BookingStepper from '@/components/BookingStepper';
import type { Booking } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import {
  Clock,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  ArrowLeft,
  CheckCircle2,
  Lock,
  Train,
  Calendar,
  Users,
  QrCode,
  Sparkles
} from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);

  // Countdown timer state
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    fetch(`/api/bookings/${bookingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.error || 'Failed to load booking');
        } else {
          setBooking(data.booking);

          // If already confirmed, redirect to confirmation immediately
          if (data.booking.booking_status === 'CONFIRMED') {
            router.push(`/booking/confirmation/${bookingId}`);
            return;
          }

          if (data.booking.pending_expires_at) {
            const expiryTime = new Date(data.booking.pending_expires_at).getTime();
            const now = Date.now();
            const diff = Math.max(0, Math.floor((expiryTime - now) / 1000));
            setTimeLeft(diff);
            if (diff <= 0) setExpired(true);
          }
        }
      })
      .catch((err) => {
        console.error('Error fetching booking:', err);
        setError('Network error loading booking');
      })
      .finally(() => setLoading(false));
  }, [bookingId, router]);

  // Timer tick
  useEffect(() => {
    if (timeLeft <= 0) {
      if (timeLeft === 0 && booking && booking.booking_status === 'PENDING_PAYMENT') {
        setExpired(true);
      }
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft, booking]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePay = async () => {
    if (expired) {
      setError('Seat hold has expired. Please initiate a new booking.');
      return;
    }

    setError('');
    setProcessingPayment(true);

    try {
      // 1. Create Razorpay order on backend
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ booking_id: parseInt(bookingId, 10) }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || 'Failed to initiate payment');
        setProcessingPayment(false);
        return;
      }

      // 2. Launch hosted Razorpay Modal
      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'RailReserve Express',
        description: `PNR: ${booking?.pnr}`,
        order_id: orderData.order_id,
        prefill: {
          name: booking?.user_name || 'Passenger',
          email: booking?.user_email || 'user@railway.com',
        },
        theme: {
          color: '#C8102E', // Trenitalia Brand Red
        },
        handler: async function (response: any) {
          // 3. Verify server-side cryptographic HMAC signature
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                booking_id: parseInt(bookingId, 10),
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              router.push(`/booking/confirmation/${bookingId}`);
            } else {
              setError(verifyData.error || 'Payment verification failed');
              setProcessingPayment(false);
            }
          } catch (err: any) {
            setError(err.message || 'Error communicating with verification service');
            setProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: function () {
            setProcessingPayment(false);
          },
        },
      };

      if (typeof window.Razorpay === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => {
          const rzp = new window.Razorpay(options);
          rzp.open();
        };
        document.body.appendChild(script);
      } else {
        const rzp = new window.Razorpay(options);
        rzp.open();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to open payment gateway');
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={3} />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="w-12 h-12 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-600">Setting up secure payment checkout...</p>
        </div>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={3} />
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white border border-rose-200 p-8 rounded-3xl shadow-sm space-y-3">
            <AlertCircle className="w-10 h-10 text-[#C8102E] mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">{error}</h2>
            <Link
              href="/"
              className="inline-block mt-3 px-6 py-2.5 bg-[#C8102E] text-white rounded-xl text-xs font-bold hover:bg-[#A50F27] transition"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* 4-Step Progress Indicator (Step 3) */}
      <BookingStepper currentStep={3} />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Countdown Banner */}
        <div
          className={`mb-6 p-4 rounded-2xl border flex items-center justify-between gap-4 transition-colors ${
            expired
              ? 'bg-rose-50 border-rose-300 text-rose-900'
              : timeLeft < 120
              ? 'bg-rose-50 border-rose-300 text-rose-900 animate-pulse'
              : 'bg-emerald-50 border-emerald-300 text-emerald-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <Clock
              className={`w-6 h-6 flex-shrink-0 ${
                expired || timeLeft < 120 ? 'text-[#C8102E]' : 'text-emerald-600'
              }`}
            />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">
                {expired ? 'Capacity Hold Expired' : 'Capacity Reserved Exclusively For You'}
              </div>
              <div className="text-xs">
                {expired
                  ? 'Your 10-minute seat lock has elapsed. Seats have been returned to public inventory.'
                  : 'Complete payment before the timer expires to confirm your reservation slip.'}
              </div>
            </div>
          </div>

          <div className="font-mono text-2xl font-black px-4 py-1.5 rounded-xl bg-white shadow-sm border border-gray-200 flex-shrink-0">
            {expired ? '00:00' : formatTimer(timeLeft)}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {booking && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Journey & Passengers Manifest */}
            <div className="lg:col-span-7 space-y-6">
              {/* Journey Card */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-[#C8102E] border border-rose-200">
                      #{booking.train_number}
                    </span>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                      Journey Itinerary
                    </span>
                  </div>
                  <div className="text-xs font-mono font-bold text-gray-600">
                    PNR: {booking.pnr}
                  </div>
                </div>

                <h2 className="text-xl font-black text-gray-900 mb-4">
                  {booking.train_name}
                </h2>

                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-3 text-xs mb-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900">
                      {booking.source_station_name} ({booking.source_station_code})
                    </span>
                    <span className="font-mono font-bold text-gray-700">
                      {booking.departure_time ? formatTime12h(booking.departure_time) : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 px-2 py-1 bg-white rounded-lg text-[11px] font-semibold text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-[#C8102E]" />
                    Duration: {booking.formatted_duration || 'Scheduled'}
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-900">
                      {booking.destination_station_name} ({booking.destination_station_code})
                    </span>
                    <span className="font-mono font-bold text-gray-700">
                      {booking.arrival_time ? formatTime12h(booking.arrival_time) : ''}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-gray-200 flex items-center gap-1.5 text-gray-600">
                    <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                    Date of Journey: <strong className="text-gray-900">{booking.journey_date}</strong>
                  </div>
                </div>

                {/* Passenger Manifest */}
                <div>
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                    Passenger Details ({booking.passengers?.length || 0})
                  </h4>
                  <div className="space-y-1.5">
                    {booking.passengers?.map((p, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-gray-50 border border-gray-100"
                      >
                        <span className="font-bold text-gray-900 flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-[10px]">
                            {idx + 1}
                          </span>
                          {p.passenger_name}
                        </span>
                        <span className="text-gray-500 font-medium">
                          {p.age} yrs • {p.gender}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Payment Box */}
            <div className="lg:col-span-5 space-y-6 sticky top-28">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-sm">
                <h3 className="text-base font-black text-gray-900 mb-4 pb-3 border-b border-gray-100">
                  Payment Summary
                </h3>

                <div className="space-y-2.5 text-xs text-gray-600 mb-6">
                  <div className="flex justify-between">
                    <span>Base Fare per Passenger</span>
                    <span className="font-semibold text-gray-900">₹{booking.fare_per_passenger}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Number of Passengers</span>
                    <span className="font-semibold text-gray-900">× {booking.passenger_count || booking.passengers?.length || 1}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Simulation GST / Convenience</span>
                    <span className="font-semibold text-emerald-600">₹0.00 (Waived)</span>
                  </div>

                  <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-gray-900">Total Payable</span>
                    <span className="text-3xl font-black text-gray-900">
                      ₹{booking.total_amount}
                    </span>
                  </div>
                </div>

                {expired ? (
                  <div className="space-y-3">
                    <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs font-semibold">
                      Hold period expired. Please select your train again.
                    </div>
                    <Link
                      href="/"
                      className="w-full py-3 bg-gray-900 text-white rounded-xl text-xs font-bold text-center block"
                    >
                      Search Trains Again
                    </Link>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handlePay}
                    disabled={processingPayment}
                    className="w-full py-4 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg transition flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" />
                    {processingPayment ? 'PROCESSING CHECKOUT...' : `PAY ₹${booking.total_amount} WITH RAZORPAY`}
                  </button>
                )}

                <div className="mt-5 pt-4 border-t border-gray-100 space-y-2 text-[11px] text-gray-500">
                  <div className="flex items-center gap-2 text-emerald-700">
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    <span>Razorpay 256-bit SSL encrypted checkout</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <span>Supports Test UPI, Cards, and Netbanking</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
