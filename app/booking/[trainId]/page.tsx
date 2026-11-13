'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/components/AuthContext';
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

  const [train, setTrain] = useState<TrainSearchResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [passengers, setPassengers] = useState<PassengerForm[]>([
    { passenger_name: '', age: '', gender: 'MALE' },
  ]);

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
        setError(`Please enter passenger #${i + 1} name`);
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
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-500 font-medium">
        Loading booking information...
      </div>
    );
  }

  if (error && !train) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-rose-900">{error}</h2>
          <Link
            href="/"
            className="inline-block px-4 py-2 bg-rail-navy text-white text-xs font-semibold rounded-lg"
          >
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  const baseFare = train ? train.fare * passengers.length : 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Back button */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="text-xs font-semibold text-slate-500 hover:text-rail-navy flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Trains List
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Passenger Entry */}
        <div className="lg:col-span-8 space-y-6">
          {/* Train Snapshot Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-rail-navy text-white">
                  #{train?.train_number}
                </span>
                <h1 className="text-lg font-bold text-slate-900">{train?.train_name}</h1>
              </div>
              <div className="text-xs font-semibold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 w-fit">
                Date: {journeyDate}
              </div>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-2 text-center items-center">
              <div>
                <span className="text-sm font-extrabold text-slate-900 block">
                  {formatTime12h(train?.departure_time || '')}
                </span>
                <span className="text-xs font-bold text-slate-600 block">{train?.source_station_code}</span>
                <span className="text-[11px] text-slate-400 truncate block">{train?.source_station_name}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {train?.formatted_duration}
                </span>
                <div className="w-full relative flex items-center justify-center my-1">
                  <div className="w-full h-0.5 bg-slate-300" />
                  <ArrowRight className="w-3 h-3 text-slate-400 absolute" />
                </div>
              </div>
              <div>
                <span className="text-sm font-extrabold text-slate-900 block">
                  {formatTime12h(train?.arrival_time || '')}
                </span>
                <span className="text-xs font-bold text-slate-600 block">{train?.destination_station_code}</span>
                <span className="text-[11px] text-slate-400 truncate block">{train?.destination_station_name}</span>
              </div>
            </div>
          </div>

          {/* User Sign-In Notice if not logged in */}
          {!user && (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-amber-800">
                <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>You must be signed in to confirm this reservation hold.</span>
              </div>
              <Link
                href={`/login?redirect=/booking/${trainId}?date=${journeyDate}`}
                className="px-3.5 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg hover:bg-amber-700 transition"
              >
                Sign In Now
              </Link>
            </div>
          )}

          {/* Passenger Details Form */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Passenger Information</h2>
                <p className="text-xs text-slate-500">Provide government ID matching passenger details (Max 6)</p>
              </div>
              <button
                type="button"
                onClick={addPassenger}
                disabled={passengers.length >= 6}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition disabled:opacity-50"
              >
                <UserPlus className="w-3.5 h-3.5" />
                Add Passenger
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {passengers.map((p, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 relative group"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Passenger #{idx + 1}</span>
                    {passengers.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePassenger(idx)}
                        className="text-slate-400 hover:text-rose-600 transition"
                        title="Remove passenger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-6">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Ramesh Kumar"
                        value={p.passenger_name}
                        onChange={(e) => updatePassenger(idx, 'passenger_name', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy"
                        required
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                        Age
                      </label>
                      <input
                        type="number"
                        placeholder="e.g. 28"
                        min="1"
                        max="120"
                        value={p.age}
                        onChange={(e) => updatePassenger(idx, 'age', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy"
                        required
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-600 uppercase mb-1">
                        Gender
                      </label>
                      <select
                        value={p.gender}
                        onChange={(e: any) => updatePassenger(idx, 'gender', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy"
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-rail-dark font-extrabold text-sm rounded-xl shadow-md transition active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4" />
                  {submitting ? 'Holding Seats...' : 'Hold Seats & Continue to Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Col: Fare Summary & Guarantees */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100 uppercase tracking-wide">
              Fare Summary
            </h2>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Base Fare (₹{train?.fare} × {passengers.length})</span>
                <span className="font-semibold text-slate-900">₹{baseFare.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Reservation & Safety Fee</span>
                <span className="font-semibold text-emerald-600">FREE</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Payment Processing</span>
                <span className="font-semibold text-emerald-600">FREE (Test Mode)</span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
                <span className="font-bold text-slate-900">Total Payable</span>
                <span className="text-xl font-extrabold text-slate-900">
                  ₹{baseFare.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[11px] text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Atomic Concurrency Hold
              </div>
              <p>
                Clicking hold will lock {passengers.length} seat(s) exclusively for you for 10 minutes. No other user can take these seats while your hold is active.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500 font-medium">Loading booking...</div>}>
      <BookingContent />
    </Suspense>
  );
}
