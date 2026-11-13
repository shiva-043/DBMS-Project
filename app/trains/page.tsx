'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import type { TrainSearchResult } from '@/types';
import { Train, Clock, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, AlertTriangle, Sparkles, Filter } from 'lucide-react';
import { formatTime12h } from '@/lib/train-utils';

function TrainsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const source = searchParams.get('source');
  const destination = searchParams.get('destination');
  const date = searchParams.get('date');

  const [trains, setTrains] = useState<TrainSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState<'departure' | 'duration' | 'fare'>('departure');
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

  if (sortBy === 'departure') {
    processedTrains.sort((a, b) => a.departure_time.localeCompare(b.departure_time));
  } else if (sortBy === 'duration') {
    processedTrains.sort((a, b) => a.duration_minutes - b.duration_minutes);
  } else if (sortBy === 'fare') {
    processedTrains.sort((a, b) => a.fare - b.fare);
  }

  const sampleTrain = trains[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
      {/* Route Header Banner */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-500 tracking-wider mb-1">
            <Link href="/" className="hover:text-amber-600 flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Modify Search
            </Link>
            <span>•</span>
            <span>Journey Date: {date}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            {sampleTrain ? (
              <>
                <span>{sampleTrain.source_station_name}</span>
                <span className="text-slate-400">({sampleTrain.source_station_code})</span>
                <ArrowRight className="w-5 h-5 text-amber-500" />
                <span>{sampleTrain.destination_station_name}</span>
                <span className="text-slate-400">({sampleTrain.destination_station_code})</span>
              </>
            ) : (
              <span>Search Results</span>
            )}
          </h1>
        </div>

        {/* Filter and Sort controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-100 px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-200 transition">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="rounded text-amber-500 focus:ring-amber-400"
            />
            <span className="font-medium">Available Seats Only</span>
          </label>

          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500 font-medium">Sort:</span>
            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
            >
              <option value="departure">Departure Time</option>
              <option value="duration">Fastest Duration</option>
              <option value="fare">Lowest Price</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-40 bg-white rounded-xl border border-slate-200 p-6 animate-pulse">
              <div className="h-6 w-1/3 bg-slate-200 rounded mb-4" />
              <div className="h-12 w-full bg-slate-100 rounded" />
            </div>
          ))}
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="bg-rose-50 border border-rose-200 p-6 rounded-xl text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-rose-900">{error}</h2>
          <p className="text-xs text-rose-600">Please verify your search query or try different stations.</p>
          <Link
            href="/"
            className="inline-block mt-2 px-4 py-2 bg-rose-600 text-white rounded-lg text-xs font-semibold hover:bg-rose-700 transition"
          >
            Back to Search
          </Link>
        </div>
      )}

      {/* No Results */}
      {!loading && !error && processedTrains.length === 0 && (
        <div className="bg-white border border-slate-200 p-12 rounded-xl text-center space-y-4">
          <Train className="w-12 h-12 text-slate-400 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">No Direct Trains Found</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            No scheduled trains were found connecting these stations on {date}. Try searching for major junctions like New Delhi (NDLS), Mumbai Central (MMCT), Howrah (HWH), or Bangalore (SBC).
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2.5 bg-rail-navy text-white text-sm font-semibold rounded-lg hover:bg-rail-navy/90 transition shadow"
          >
            Search Other Routes
          </Link>
        </div>
      )}

      {/* Results List */}
      {!loading && !error && processedTrains.length > 0 && (
        <div className="space-y-4">
          <div className="text-xs font-semibold text-slate-500 px-1">
            Showing {processedTrains.length} train(s) on {date}
          </div>

          {processedTrains.map((train) => (
            <div
              key={train.train_id}
              className="bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition p-5 sm:p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Train Info */}
                <div className="lg:col-span-4 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-rail-blue text-white">
                      #{train.train_number}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">{train.train_name}</h2>
                  </div>
                  <p className="text-xs text-slate-500">
                    Runs daily • Standard Sleeper / Chair Class
                  </p>
                </div>

                {/* Timeline / Route info */}
                <div className="lg:col-span-5 flex items-center justify-between gap-3 bg-slate-50/70 p-3 rounded-lg border border-slate-100">
                  <div className="text-left">
                    <span className="text-base font-extrabold text-slate-900 block">
                      {formatTime12h(train.departure_time)}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 block">
                      {train.source_station_code}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate max-w-[100px] block">
                      {train.source_station_name}
                    </span>
                  </div>

                  {/* Duration line */}
                  <div className="flex-1 px-2 flex flex-col items-center">
                    <span className="text-[11px] font-medium text-slate-500 flex items-center gap-1 mb-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {train.formatted_duration}
                    </span>
                    <div className="w-full relative flex items-center justify-center">
                      <div className="w-full h-0.5 bg-slate-300" />
                      <div className="absolute w-2 h-2 rounded-full bg-slate-400" />
                    </div>
                    {train.is_next_day && (
                      <span className="mt-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                        +1 Day Arrival
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <span className="text-base font-extrabold text-slate-900 block">
                      {formatTime12h(train.arrival_time)}
                    </span>
                    <span className="text-xs font-semibold text-slate-600 block">
                      {train.destination_station_code}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate max-w-[100px] block">
                      {train.destination_station_name}
                    </span>
                  </div>
                </div>

                {/* Pricing & Booking action */}
                <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                  <div className="text-left lg:text-right">
                    <div className="text-lg font-extrabold text-slate-900">
                      ₹{train.fare.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] text-slate-500">per passenger</div>

                    {/* Live Availability Badge */}
                    <div className="mt-1.5">
                      {train.available_seats > 10 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          AVAILABLE ({train.available_seats})
                        </span>
                      ) : train.available_seats > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <AlertTriangle className="w-3 h-3" />
                          FILLING FAST ({train.available_seats})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertCircle className="w-3 h-3" />
                          SOLD OUT
                        </span>
                      )}
                    </div>
                  </div>

                  {train.is_available ? (
                    <Link
                      href={`/booking/${train.train_id}?date=${date}`}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-rail-navy hover:bg-rail-navy/90 text-white font-bold text-xs rounded-lg shadow transition active:scale-95"
                    >
                      Book Ticket
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      disabled
                      className="px-5 py-2.5 bg-slate-200 text-slate-400 font-bold text-xs rounded-lg cursor-not-allowed"
                    >
                      No Seats
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TrainsPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-slate-500 font-medium">Loading search results...</div>}>
      <TrainsContent />
    </Suspense>
  );
}
