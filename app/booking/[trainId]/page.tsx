'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
import BookingStepper from '@/components/BookingStepper';
import type { TrainSearchResult } from '@/types';
import { formatTime12h } from '@/lib/train-utils';
import {
  Train,
  Clock,
  ArrowRight,
  ArrowLeft,
  UserPlus,
  Trash2,
  Lock,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Users,
  CheckCircle2,
  Calendar
} from 'lucide-react';

interface PassengerForm {
  passenger_name: string;
  age: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
}

function BookingContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const trainId = params.trainId as string;
  const journeyDate = searchParams.get('date');
  const initialPaxCount = parseInt(searchParams.get('passengers') || '1', 10);

  const [train, setTrain] = useState<TrainSearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Initialize passenger list based on query param count (1-6)
  const [passengers, setPassengers] = useState<PassengerForm[]>(() => {
    const count = Math.min(Math.max(initialPaxCount, 1), 6);
    return Array.from({ length: count }, () => ({
      passenger_name: '',
      age: '',
      gender: 'MALE' as const,
    }));
  });

  useEffect(() => {
    if (!trainId || !journeyDate) {
      setError('Missing train or date information');
      setLoading(false);
      return;
    }

    fetch(`/api/trains/${trainId}?date=${journeyDate}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.error || 'Failed to load train details');
        } else {
          setTrain(data.train);
        }
      })
      .catch((err) => {
        console.error('Error fetching train:', err);
        setError('Network error loading train');
      })
      .finally(() => setLoading(false));
  }, [trainId, journeyDate]);

  const addPassenger = () => {
    if (passengers.length >= 6) {
      alert('Maximum 6 passengers allowed per booking');
      return;
    }
    setPassengers([...passengers, { passenger_name: '', age: '', gender: 'MALE' }]);
  };

  const removePassenger = (index: number) => {
    if (passengers.length <= 1) return;
    setPassengers(passengers.filter((_, idx) => idx !== index));
  };

  const updatePassenger = (index: number, field: keyof PassengerForm, value: string) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      router.push(`/login?redirect=/booking/${trainId}?date=${journeyDate}`);
      return;
    }

    // Validation
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.passenger_name.trim()) {
        setError(`Please enter passenger #${i + 1} full name`);
        return;
      }
      const ageNum = parseInt(p.age, 10);
      if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        setError(`Please enter a valid age (1-120) for passenger #${i + 1}`);
        return;
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings/hold', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          train_id: parseInt(trainId, 10),
          journey_date: journeyDate,
          passengers,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to hold seats for booking');
        setSubmitting(false);
        return;
      }

      // Successfully held seats! Navigate to checkout
      router.push(`/payment/${data.booking_id}`);
    } catch (err: any) {
      setError(err.message || 'Network error while reserving seats');
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={2} />
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="w-12 h-12 border-4 border-[#C8102E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-semibold text-gray-600">Retrieving train and journey information...</p>
        </div>
      </div>
    );
  }

  if (error && !train) {
    return (
      <div className="flex-1 bg-[#F5F6F7] pb-24">
        <BookingStepper currentStep={2} />
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white border border-rose-200 p-8 rounded-3xl shadow-sm space-y-3">
            <AlertCircle className="w-10 h-10 text-[#C8102E] mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">{error}</h2>
            <Link
              href="/trains"
              className="inline-block mt-3 px-6 py-2.5 bg-[#C8102E] text-white rounded-xl text-xs font-bold hover:bg-[#A50F27] transition"
            >
              Return to Trains
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const farePerPassenger = train ? Number(train.fare) : 0;
  const totalAmount = farePerPassenger * passengers.length;

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* 4-Step Progress Indicator (Step 2) */}
      <BookingStepper currentStep={2} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Back navigation */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="text-xs font-bold text-gray-500 hover:text-gray-900 flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Train Results
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Passenger Form */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                <div>
                  <h2 className="text-xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#C8102E]" />
                    Passenger Manifest ({passengers.length}/6)
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Enter official identification names matching passenger photo ID.
                  </p>
                </div>

                {passengers.length < 6 && (
                  <button
                    type="button"
                    onClick={addPassenger}
                    className="px-3.5 py-2 bg-rose-50 hover:bg-[#C8102E] text-[#C8102E] hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-rose-200"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Passenger
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {passengers.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-gray-50/70 border border-gray-200 relative"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-black uppercase tracking-wider text-gray-800 flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#C8102E] text-white flex items-center justify-center text-[10px]">
                          {idx + 1}
                        </span>
                        Passenger #{idx + 1}
                      </span>

                      {passengers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePassenger(idx)}
                          className="text-gray-400 hover:text-rose-600 transition p-1"
                          title="Remove passenger"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      {/* Name */}
                      <div className="sm:col-span-6">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                          Full Name (as per Govt ID)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Kumar"
                          value={p.passenger_name}
                          onChange={(e) => updatePassenger(idx, 'passenger_name', e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                        />
                      </div>

                      {/* Age */}
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                          Age
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="120"
                          required
                          placeholder="28"
                          value={p.age}
                          onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                          className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                        />
                      </div>

                      {/* Gender */}
                      <div className="sm:col-span-4">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                          Gender
                        </label>
                        <select
                          value={p.gender}
                          onChange={(e: any) => updatePassenger(idx, 'gender', e.target.value)}
                          className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                        >
                          <option value="MALE">Male</option>
                          <option value="FEMALE">Female</option>
                          <option value="OTHER">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Submit Action */}
                <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-xs text-gray-500 flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-[#C8102E]" />
                    Seats are held atomically for 10 minutes upon proceeding.
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {submitting ? 'RESERVING SEATS...' : 'PROCEED TO PAYMENT'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Sticky Journey & Fare Summary */}
          {train && (
            <div className="lg:col-span-4 space-y-6 sticky top-28">
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-gray-200/90 shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-[#C8102E] border border-rose-200">
                    #{train.train_number}
                  </span>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                    Journey Summary
                  </span>
                </div>

                <h3 className="text-lg font-black text-gray-900 mb-4">
                  {train.train_name}
                </h3>

                {/* Timeline Box */}
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 mb-5 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-900">
                      {train.source_station_name} ({train.source_station_code})
                    </span>
                    <span className="font-mono font-bold text-gray-700">
                      {formatTime12h(train.departure_time)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 px-2 py-1 bg-white rounded-lg text-[11px] font-semibold text-gray-500">
                    <Clock className="w-3.5 h-3.5 text-[#C8102E]" />
                    Duration: {train.formatted_duration}
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-900">
                      {train.destination_station_name} ({train.destination_station_code})
                    </span>
                    <span className="font-mono font-bold text-gray-700">
                      {formatTime12h(train.arrival_time)}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-gray-200 text-xs text-gray-500 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                    Date: <strong className="text-gray-800">{journeyDate}</strong>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="border-t border-gray-100 pt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Base Fare per Passenger</span>
                    <span className="font-semibold text-gray-900">₹{farePerPassenger}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Passengers</span>
                    <span className="font-semibold text-gray-900">× {passengers.length}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Platform Booking Fee</span>
                    <span className="font-semibold text-emerald-600">FREE</span>
                  </div>

                  <div className="border-t border-gray-200 pt-3 flex justify-between items-baseline">
                    <span className="text-sm font-bold text-gray-900">Total Payable</span>
                    <span className="text-2xl font-black text-gray-900">₹{totalAmount}</span>
                  </div>
                </div>

                {/* 10-Minute Hold Guarantee Badge */}
                <div className="mt-5 p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-[11px] text-rose-800 flex items-start gap-2">
                  <Lock className="w-4 h-4 text-[#C8102E] flex-shrink-0 mt-0.5" />
                  <span>
                    Your seats are locked for 10 minutes upon proceeding. No other user can reserve these seats during your checkout.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 max-w-4xl mx-auto px-4 py-20 text-center text-gray-500 animate-pulse">
          Loading booking form...
        </div>
      }
    >
      <BookingContent />
    </Suspense>
  );
}
