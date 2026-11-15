'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import BookingStepper from '@/components/BookingStepper';
import type { TrainSearchResult } from '@/types';
import { ACTIVE_DB_ROUTES } from '@/lib/data/india-destinations';
import {
  Train,
  Clock,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Filter,
  ShieldCheck,
  Calendar,
  Users
} from 'lucide-react';
import { formatTime12h } from '@/lib/train-utils';

function TrainsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Support both 'source'/'destination' and 'from'/'to' query params
  const source = searchParams.get('source') || searchParams.get('from');
  const destination = searchParams.get('destination') || searchParams.get('to');
  const date = searchParams.get('date');
  const passengers = Number(searchParams.get('passengers') || '1');

  const [trains, setTrains] = useState<TrainSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'fare' | 'fastest' | 'departure'>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  useEffect(() => {
    if (!source || !destination || !date) {
      setError('Please provide origin, destination, and journey date');
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`/api/trains/search?source=${source}&destination=${destination}&date=${date}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.success) {
          setError(data.error || 'Failed to search trains');
        } else {
          setTrains(data.trains);
        }
      })
      .catch((err) => {
        console.error('Error fetching trains:', err);
        setError('Network error occurred while fetching trains');
      })
      .finally(() => setLoading(false));
  }, [source, destination, date]);

  // Sort and filter trains
  let processedTrains = [...trains];
  if (onlyAvailable) {
    processedTrains = processedTrains.filter((t) => t.is_available);
  }

  if (activeTab === 'departure') {
    processedTrains.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  } else if (activeTab === 'fastest') {
    processedTrains.sort((a, b) => a.duration_minutes - b.duration_minutes);
  } else if (activeTab === 'fare') {
    processedTrains.sort((a, b) => a.fare - b.fare);
  }

  const sampleTrain = trains[0];

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-20">
      {/* 4-Step Progress Indicator (Step 1) */}
      <BookingStepper currentStep={1} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Route Header Banner */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 sm:p-7 rounded-3xl border border-gray-200/90 shadow-sm">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase text-gray-500 tracking-wider mb-2">
              <Link href="/#search-panel" className="text-[#C8102E] hover:underline flex items-center gap-1 font-bold">
                <ArrowLeft className="w-3.5 h-3.5" /> Modify Search
              </Link>
              <span>•</span>
              <span className="flex items-center gap-1 text-gray-700">
                <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                {date}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 text-gray-700">
                <Users className="w-3.5 h-3.5 text-[#C8102E]" />
                {passengers} {passengers === 1 ? 'Passenger' : 'Passengers'}
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900 flex items-center gap-2">
              {sampleTrain ? (
                <>
                  <span>{sampleTrain.source_station_name}</span>
                  <span className="text-gray-400 font-mono text-lg font-bold">({sampleTrain.source_station_code})</span>
                  <ArrowRight className="w-5 h-5 text-[#C8102E]" />
                  <span>{sampleTrain.destination_station_name}</span>
                  <span className="text-gray-400 font-mono text-lg font-bold">({sampleTrain.destination_station_code})</span>
                </>
              ) : (
                <span>Train Search Results</span>
              )}
            </h1>
          </div>

          {/* Availability filter */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer bg-gray-50 border border-gray-200 px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded text-[#C8102E] focus:ring-[#C8102E]"
              />
              <span>Available Seats Only</span>
            </label>
          </div>
        </div>

        {/* Trenitalia Functional Sort Tabs */}
        {!loading && !error && trains.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">
              Sort By:
            </span>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'all'
                  ? 'bg-[#C8102E] text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              All Direct Trains ({trains.length})
            </button>
            <button
              onClick={() => setActiveTab('fare')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'fare'
                  ? 'bg-[#C8102E] text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Lowest Fare
            </button>
            <button
              onClick={() => setActiveTab('fastest')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'fastest'
                  ? 'bg-[#C8102E] text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Fastest Journey
            </button>
            <button
              onClick={() => setActiveTab('departure')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === 'departure'
                  ? 'bg-[#C8102E] text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Earliest Departure
            </button>
          </div>
        )}

        {/* Loading State Skeletons */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-44 bg-white rounded-3xl border border-gray-200 p-6 animate-pulse">
                <div className="h-6 w-1/4 bg-gray-200 rounded mb-4" />
                <div className="h-16 w-full bg-gray-100 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="bg-white border border-rose-200 p-10 rounded-3xl text-center space-y-3 shadow-sm">
            <AlertCircle className="w-10 h-10 text-[#C8102E] mx-auto" />
            <h2 className="text-xl font-bold text-gray-900">{error}</h2>
            <p className="text-xs text-gray-500 max-w-md mx-auto">
              Please verify your departure and arrival stations or choose an active corridor.
            </p>
            <Link
              href="/#search-panel"
              className="inline-block mt-3 px-6 py-2.5 bg-[#C8102E] text-white rounded-xl text-xs font-bold hover:bg-[#A50F27] transition"
            >
              Return to Search
            </Link>
          </div>
        )}

        {/* No Results Fallback */}
        {!loading && !error && processedTrains.length === 0 && (
          <div className="bg-white border border-gray-200 p-12 rounded-3xl text-center space-y-6 shadow-sm">
            <Train className="w-14 h-14 text-gray-300 mx-auto" />
            <div>
              <h2 className="text-2xl font-black text-gray-900">No Direct Trains Scheduled for This Route</h2>
              <p className="text-xs text-gray-500 max-w-lg mx-auto mt-2 leading-relaxed">
                The RailReserve simulation database currently operates scheduled daily direct services on these premier corridors:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-2 text-left">
              {ACTIVE_DB_ROUTES.slice(0, 3).map((r) => (
                <Link
                  key={r.id}
                  href={`/trains?source=${r.fromStationId}&destination=${r.toStationId}&date=${date}&passengers=${passengers}`}
                  className="p-4 bg-gray-50 hover:bg-rose-50 border border-gray-200 rounded-2xl transition group"
                >
                  <span className="text-[10px] font-bold text-[#C8102E] uppercase block mb-1">
                    Train #{r.trainNumber}
                  </span>
                  <div className="text-sm font-bold text-gray-900 group-hover:text-[#C8102E]">
                    {r.fromCode} ➔ {r.toCode}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{r.trainName}</div>
                </Link>
              ))}
            </div>

            <Link
              href="/#search-panel"
              className="inline-block px-6 py-3 bg-[#C8102E] text-white rounded-xl text-xs font-bold hover:bg-[#A50F27] transition shadow"
            >
              Change Stations
            </Link>
          </div>
        )}

        {/* Train Cards List */}
        {!loading && !error && processedTrains.length > 0 && (
          <div className="space-y-5">
            {processedTrains.map((train) => {
              const hasEnoughSeats = train.available_seats >= passengers;
              const isLowAvailability = train.available_seats > 0 && train.available_seats < 15;

              return (
                <div
                  key={train.train_id}
                  className="bg-white rounded-3xl border border-gray-200/90 shadow-sm hover:shadow-lg transition-all duration-200 p-6 sm:p-7 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-6"
                >
                  {/* Train Identity */}
                  <div className="lg:w-1/4">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-50 text-[#C8102E] border border-rose-200">
                        #{train.train_number}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-gray-100 text-gray-700">
                        EXPRESS
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-gray-900 leading-tight">
                      {train.train_name}
                    </h3>
                    <div className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                      <Train className="w-3.5 h-3.5 text-gray-400" />
                      Direct Rail Corridor
                    </div>
                  </div>

                  {/* Horizontal Timeline (Trenitalia Signature Pattern) */}
                  <div className="lg:w-2/5 flex items-center justify-between gap-4 px-2 sm:px-6 py-3 bg-gray-50/70 rounded-2xl border border-gray-100">
                    {/* Departure */}
                    <div className="text-left">
                      <div className="text-2xl font-black text-gray-900 leading-none">
                        {formatTime12h(train.departure_time)}
                      </div>
                      <div className="text-xs font-bold text-gray-700 mt-1">
                        {train.source_station_code}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate max-w-[100px]">
                        {train.source_station_name}
                      </div>
                    </div>

                    {/* Timeline Line with Duration */}
                    <div className="flex-1 flex flex-col items-center px-2">
                      <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1 mb-1">
                        <Clock className="w-3 h-3 text-[#C8102E]" />
                        {train.formatted_duration}
                      </span>
                      <div className="w-full flex items-center">
                        <div className="w-2 h-2 rounded-full bg-[#C8102E]" />
                        <div className="flex-1 h-0.5 bg-gray-300 relative">
                          <Train className="w-3.5 h-3.5 text-[#C8102E] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-50 px-0.5" />
                        </div>
                        <div className="w-2 h-2 rounded-full bg-gray-900" />
                      </div>
                      <span className="text-[10px] font-semibold text-emerald-600 mt-1">
                        Non-Stop / Direct
                      </span>
                    </div>

                    {/* Arrival */}
                    <div className="text-right">
                      <div className="text-2xl font-black text-gray-900 leading-none flex items-center justify-end gap-1">
                        {formatTime12h(train.arrival_time)}
                        {train.is_next_day && (
                          <span className="text-[10px] font-bold text-[#C8102E] align-top">
                            +1d
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-bold text-gray-700 mt-1">
                        {train.destination_station_code}
                      </div>
                      <div className="text-[11px] text-gray-400 truncate max-w-[100px]">
                        {train.destination_station_name}
                      </div>
                    </div>
                  </div>

                  {/* Seat Availability & Price CTA */}
                  <div className="lg:w-1/3 flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between lg:justify-center gap-3 border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-left lg:text-right">
                      <div className="text-2xl font-black text-gray-900">
                        ₹{train.fare}
                        <span className="text-xs font-normal text-gray-500"> / pax</span>
                      </div>
                      
                      {/* Availability status badge */}
                      <div className="mt-1">
                        {train.available_seats === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Sold Out
                          </span>
                        ) : isLowAvailability ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Only {train.available_seats} seats left
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Available ({train.available_seats} seats)
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Book Button */}
                    {hasEnoughSeats ? (
                      <Link
                        href={`/booking/${train.train_id}?date=${date}&passengers=${passengers}`}
                        className="w-full sm:w-auto px-7 py-3 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow-md transition-all duration-200 flex items-center justify-center gap-2 active:scale-98"
                      >
                        SELECT JOURNEY
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : (
                      <button
                        disabled
                        className="w-full sm:w-auto px-6 py-3 bg-gray-200 text-gray-400 text-xs font-bold rounded-xl cursor-not-allowed"
                      >
                        {train.available_seats === 0 ? 'SOLD OUT' : 'NOT ENOUGH SEATS'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrainsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 max-w-7xl mx-auto px-4 py-12 w-full animate-pulse">
          <div className="h-10 w-1/3 bg-gray-200 rounded mb-6" />
          <div className="space-y-4">
            <div className="h-40 bg-white rounded-2xl border border-gray-200" />
            <div className="h-40 bg-white rounded-2xl border border-gray-200" />
          </div>
        </div>
      }
    >
      <TrainsContent />
    </Suspense>
  );
}
