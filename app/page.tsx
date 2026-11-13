'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import StationSelect from '@/components/StationSelect';
import type { Station } from '@/types';
import { ArrowLeftRight, Calendar, Search, ShieldCheck, Clock, CreditCard, Sparkles } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [stations, setStations] = useState<Station[]>([]);
  const [sourceStation, setSourceStation] = useState<Station | null>(null);
  const [destStation, setDestStation] = useState<Station | null>(null);

  // Default date to tomorrow in YYYY-MM-DD
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const [journeyDate, setJourneyDate] = useState(tomorrowStr);

  const [error, setError] = useState('');
  const [loadingStations, setLoadingStations] = useState(true);

  useEffect(() => {
    fetch('/api/stations')
      .then((res) => res.json())
      .then((data) => {
        if (data.stations) {
          setStations(data.stations);
          // Pre-populate with first two default stations (NDLS to MMCT)
          if (data.stations.length >= 2) {
            setSourceStation(data.stations[0]);
            setDestStation(data.stations[1]);
          }
        }
      })
      .catch((err) => console.error('Error loading stations:', err))
      .finally(() => setLoadingStations(false));
  }, []);

  const handleSwap = () => {
    const temp = sourceStation;
    setSourceStation(destStation);
    setDestStation(temp);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!sourceStation) {
      setError('Please select a departure station');
      return;
    }
    if (!destStation) {
      setError('Please select an arrival station');
      return;
    }
    if (sourceStation.station_id === destStation.station_id) {
      setError('Departure and destination stations cannot be the same');
      return;
    }
    if (!journeyDate) {
      setError('Please choose a journey date');
      return;
    }

    router.push(
      `/trains?source=${sourceStation.station_id}&destination=${destStation.station_id}&date=${journeyDate}`
    );
  };

  const handleQuickRoute = (srcCode: string, dstCode: string) => {
    const src = stations.find((s) => s.station_code === srcCode);
    const dst = stations.find((s) => s.station_code === dstCode);
    if (src && dst) {
      setSourceStation(src);
      setDestStation(dst);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-rail-navy via-rail-blue to-slate-900 text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm border border-white/10">
            <Sparkles className="w-3.5 h-3.5" />
            Reliable Railway Simulation Platform
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Seamless Train Reservations <br className="hidden sm:inline" />
            <span className="text-amber-400">Without Double Booking</span>
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 font-normal">
            Real-time MySQL seat reservation with concurrency-safe row locks, 10-minute capacity holds, and Razorpay test checkout integration.
          </p>
        </div>
      </section>

      {/* Main Search Box - Floating Over Hero */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-20 w-full mb-16">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200/80 p-5 sm:p-7">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              {/* Origin Station */}
              <div className="lg:col-span-4">
                <StationSelect
                  label="From Station"
                  placeholder="Departure city or code..."
                  value={sourceStation}
                  onChange={setSourceStation}
                  stations={stations}
                />
              </div>

              {/* Swap Button */}
              <div className="lg:col-span-1 flex justify-center pb-1">
                <button
                  type="button"
                  onClick={handleSwap}
                  title="Swap Origin and Destination"
                  className="p-2.5 rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-300 transition shadow-sm active:scale-95"
                >
                  <ArrowLeftRight className="w-4 h-4" />
                </button>
              </div>

              {/* Destination Station */}
              <div className="lg:col-span-4">
                <StationSelect
                  label="To Station"
                  placeholder="Destination city or code..."
                  value={destStation}
                  onChange={setDestStation}
                  stations={stations}
                />
              </div>

              {/* Journey Date */}
              <div className="lg:col-span-3">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  Date of Journey
                </label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={journeyDate}
                  onChange={(e) => setJourneyDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-rail-navy focus:border-transparent transition shadow-sm"
                  required
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-6 flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-slate-100">
              {/* Popular quick links */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-slate-600">Popular:</span>
                <button
                  type="button"
                  onClick={() => handleQuickRoute('NDLS', 'MMCT')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition font-mono"
                >
                  NDLS → MMCT
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRoute('NDLS', 'HWH')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition font-mono"
                >
                  NDLS → HWH
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickRoute('MMCT', 'MAS')}
                  className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition font-mono"
                >
                  MMCT → MAS
                </button>
              </div>

              <button
                type="submit"
                disabled={loadingStations}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-amber-500 hover:bg-amber-400 text-rail-dark font-bold rounded-xl shadow-md hover:shadow-lg transition active:scale-[0.98] disabled:opacity-50"
              >
                <Search className="w-5 h-5 text-rail-dark" />
                Search Available Trains
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full mb-12">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Engineered for High-Concurrency Integrity
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-xl mx-auto">
            Meeting stringent ACID requirements for modern reservation architectures.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-blue-50 text-rail-blue flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-rail-blue" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Row-Lock Concurrency
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every booking transaction is protected with atomic MySQL <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800">FOR UPDATE</code> row-level locks to strictly eliminate double-booking even under concurrent checkouts.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              10-Minute Seat Reservation Hold
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Seats are temporarily locked upon passenger entry. If payment is abandoned, seats are automatically returned back to the inventory pool without manual intervention.
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <CreditCard className="w-6 h-6 text-emerald-600" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-2">
              Razorpay Test Checkout
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Full payment lifecycle simulation with server-side HMAC SHA256 signature verification and idempotent signed webhooks with audit logging.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
