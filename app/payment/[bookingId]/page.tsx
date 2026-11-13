'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Booking } from '@/types';
import { Clock, ShieldCheck, AlertCircle, CreditCard, ArrowLeft, CheckCircle2 } from 'lucide-react';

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
        name: 'RailReserve Simulator',
        description: `Booking PNR: ${booking?.pnr}`,
        order_id: orderData.order_id,
        prefill: {
          name: booking?.user_name || 'Passenger',
          email: booking?.user_email || 'user@railway.com',
        },
        theme: {
          color: '#142D4E',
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

      if (typeof window.Razorpay === 'function') {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        setError('Payment gateway SDK is loading. Please try again in a moment.');
        setProcessingPayment(false);
      }
    } catch (err: any) {
      setError(err.message || 'Payment initiation failed');
      setProcessingPayment(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center text-slate-500 font-medium">
        Loading payment details...
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-rose-900">{error}</h2>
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
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="text-xs font-semibold text-slate-500 hover:text-rail-navy flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Cancel & Return Home
        </Link>
        <span className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded border border-slate-200">
          PNR: {booking?.pnr}
        </span>
      </div>

      {/* Timer Bar */}
      <div
        className={`p-4 rounded-xl border mb-6 flex flex-col sm:flex-row items-center justify-between gap-3 ${
          expired
            ? 'bg-rose-50 border-rose-200 text-rose-800'
            : timeLeft <= 120
            ? 'bg-amber-50 border-amber-200 text-amber-800'
            : 'bg-blue-50 border-blue-200 text-blue-900'
        }`}
      >
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 flex-shrink-0" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider">
              {expired ? 'Reservation Hold Expired' : 'Temporary Seat Reservation Hold'}
            </div>
            <div className="text-xs opacity-80">
              {expired
                ? 'Your 10-minute hold window lapsed. Seats have been returned to available inventory.'
                : 'Seats are locked exclusively for you. Complete payment before the timer reaches 0.'}
            </div>
          </div>
        </div>

        <div className="font-mono text-2xl font-black px-4 py-1.5 bg-white/80 rounded-lg shadow-sm border border-black/5">
          {expired ? '00:00' : formatTimer(timeLeft)}
        </div>
      </div>

      {/* Main Payment Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">Complete Payment</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Razorpay Sandbox Test Gateway Integration
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Journey Summary */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
          <div className="flex justify-between items-center text-xs pb-2 border-b border-slate-200">
            <span className="font-bold text-slate-900">
              {booking?.train_name} (#{booking?.train_number})
            </span>
            <span className="font-semibold text-slate-600">Date: {booking?.journey_date}</span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-600">Route</span>
            <span className="font-bold text-slate-800">
              {booking?.source_station_name} ({booking?.source_station_code}) →{' '}
              {booking?.destination_station_name} ({booking?.destination_station_code})
            </span>
          </div>

          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-600">Passengers ({booking?.passengers?.length})</span>
            <span className="font-semibold text-slate-800">
              {booking?.passengers?.map((p) => p.passenger_name).join(', ')}
            </span>
          </div>
        </div>

        {/* Fare Breakdown */}
        <div className="space-y-2 text-xs pt-2">
          <div className="flex justify-between text-slate-600">
            <span>
              Fare (₹{booking?.fare_per_passenger} × {booking?.passengers?.length})
            </span>
            <span className="font-bold text-slate-900">₹{booking?.total_amount}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Payment Mode</span>
            <span className="font-semibold text-slate-700">Razorpay Test Gateway (UPI/Card)</span>
          </div>
          <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-base">
            <span className="font-bold text-slate-900">Total Amount Payable</span>
            <span className="text-2xl font-black text-slate-900">₹{booking?.total_amount}</span>
          </div>
        </div>

        {/* Pay Button */}
        <div>
          {expired ? (
            <Link
              href="/"
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm rounded-xl transition shadow flex items-center justify-center gap-2"
            >
              Start New Booking
            </Link>
          ) : (
            <button
              onClick={handlePay}
              disabled={processingPayment}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-rail-dark font-extrabold text-sm rounded-xl shadow-md transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CreditCard className="w-5 h-5 text-rail-dark" />
              {processingPayment ? 'Opening Razorpay Modal...' : `Pay ₹${booking?.total_amount} via Razorpay`}
            </button>
          )}
        </div>

        <div className="text-[11px] text-slate-500 text-center flex items-center justify-center gap-1.5 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Razorpay Test Mode active. No real credit card or bank funds are charged.</span>
        </div>
      </div>
    </div>
  );
}
