'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import StationSelect from '@/components/StationSelect';
import IndiaMap from '@/components/IndiaMap';
import type { Station } from '@/types';
import { DESTINATIONS, ACTIVE_DB_ROUTES, TRAVEL_OFFERS, SERVICE_HIGHLIGHTS, Destination } from '@/lib/data/india-destinations';
import {
  ArrowLeftRight,
  Calendar,
  Search,
  Users,
  Train,
  Clock,
  ShieldCheck,
  CreditCard,
  QrCode,
  FileText,
  Compass,
  ArrowRight,
  CheckCircle2,
  Lock,
  Sparkles,
  MapPin,
  ChevronRight,
  TrendingUp,
  Tag
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [stations, setStations] = useState<Station[]>([]);
  const [sourceStation, setSourceStation] = useState<Station | null>(null);
  const [destStation, setDestStation] = useState<Station | null>(null);

  // Tabbed Search State ('search' | 'pnr' | 'manage')
  const [searchTab, setSearchTab] = useState<'search' | 'pnr' | 'manage'>('search');
  const [pnrInput, setPnrInput] = useState('');

  // Default date to tomorrow in YYYY-MM-DD
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const [journeyDate, setJourneyDate] = useState(tomorrowStr);
  const [passengerCount, setPassengerCount] = useState<number>(1);

  const [error, setError] = useState('');
  const [loadingStations, setLoadingStations] = useState(true);
  const [recentSearches, setRecentSearches] = useState<{ from: string; to: string; date: string }[]>([]);

  // Load stations & recent searches
  useEffect(() => {
    fetch('/api/stations')
      .then((res) => res.json())
      .then((data) => {
        if (data.stations) {
          setStations(data.stations);
          // Pre-populate with NDLS (New Delhi) to MMCT (Mumbai Central)
          if (data.stations.length >= 2) {
            setSourceStation(data.stations[0]);
            setDestStation(data.stations[1]);
          }
        }
      })
      .catch((err) => console.error('Error loading stations:', err))
      .finally(() => setLoadingStations(false));

    // Load recent searches from localStorage
    try {
      const saved = localStorage.getItem('railreserve_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved).slice(0, 4));
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSwap = () => {
    const temp = sourceStation;
    setSourceStation(destStation);
    setDestStation(temp);
  };

  const saveRecentSearch = (fromName: string, toName: string, date: string) => {
    try {
      const updated = [{ from: fromName, to: toName, date }, ...recentSearches.filter(
        (s) => !(s.from === fromName && s.to === toName)
      )].slice(0, 4);
      setRecentSearches(updated);
      localStorage.setItem('railreserve_recent_searches', JSON.stringify(updated));
    } catch {
      // ignore
    }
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

    saveRecentSearch(sourceStation.station_name, destStation.station_name, journeyDate);

    router.push(
      `/trains?source=${sourceStation.station_id}&destination=${destStation.station_id}&date=${journeyDate}&passengers=${passengerCount}`
    );
  };

  const handlePnrSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pnrInput.trim()) return;
    router.push(`/pnr-status?pnr=${encodeURIComponent(pnrInput.trim().toUpperCase())}`);
  };

  // Station selected from IndiaMap
  const handleMapStationSelect = (station: Station, type: 'source' | 'destination') => {
    if (type === 'source') {
      setSourceStation(station);
    } else {
      setDestStation(station);
    }
    // Scroll smoothly to search panel
    const searchElement = document.getElementById('search-panel');
    if (searchElement) {
      searchElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleBookDestination = (dest: Destination) => {
    if (dest.stationId) {
      const match = stations.find((s) => s.station_id === dest.stationId);
      if (match) {
        setDestStation(match);
        const searchElement = document.getElementById('search-panel');
        if (searchElement) {
          searchElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    } else {
      router.push(`/destinations/${dest.id}`);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* ========================================================
          SECTION A: LARGE PHOTOGRAPHIC HERO (Trenitalia Style)
          ======================================================== */}
      <section className="relative min-h-[520px] lg:min-h-[580px] flex items-center justify-center text-white overflow-hidden">
        {/* High-Resolution Hero Photography of Indian High-Speed Rail */}
        <Image
          src="https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=2000&q=85"
          alt="High-Speed Indian Passenger Train through scenic landscape"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter brightness-[0.65]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20 pointer-events-none" />

        {/* Hero Content */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 py-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider mb-6 border border-white/20 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-[#C8102E] animate-pulse" />
            Official Indian Railway Platform
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight drop-shadow-md">
            India is closer than you think.
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-gray-200 font-normal mt-4 drop-shadow">
            Discover destinations, explore routes and book your next railway journey with guaranteed 10-minute seat holds.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs text-gray-300">
            <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Verified Seat Inventory
            </span>
            <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
              <Lock className="w-4 h-4 text-rose-400" />
              Concurrency-Safe Locking
            </span>
            <span className="flex items-center gap-1.5 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm border border-white/10">
              <CreditCard className="w-4 h-4 text-sky-400" />
              Instant Razorpay Checkout
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION B: ADVANCED TABBED RAILWAY SEARCH PANEL
          ======================================================== */}
      <div id="search-panel" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-20 w-full mb-16">
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-200/90 overflow-hidden">
          {/* Search Tabs */}
          <div className="flex border-b border-gray-200 bg-gray-50/70">
            <button
              type="button"
              onClick={() => setSearchTab('search')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition border-b-2 ${
                searchTab === 'search'
                  ? 'border-[#C8102E] text-[#C8102E] bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
              }`}
            >
              <Train className="w-4 h-4" />
              One-Way Journey
            </button>
            <button
              type="button"
              onClick={() => setSearchTab('pnr')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition border-b-2 ${
                searchTab === 'pnr'
                  ? 'border-[#C8102E] text-[#C8102E] bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
              }`}
            >
              <QrCode className="w-4 h-4" />
              PNR Status Enquiry
            </button>
            <button
              type="button"
              onClick={() => setSearchTab('manage')}
              className={`flex-1 py-4 px-6 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition border-b-2 ${
                searchTab === 'manage'
                  ? 'border-[#C8102E] text-[#C8102E] bg-white'
                  : 'border-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
              }`}
            >
              <FileText className="w-4 h-4" />
              Manage Booking
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-600" />
                {error}
              </div>
            )}

            {/* TAB 1: ONE-WAY JOURNEY SEARCH */}
            {searchTab === 'search' && (
              <form onSubmit={handleSearch}>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  {/* Origin Station */}
                  <div className="md:col-span-4">
                    <StationSelect
                      label="From Station"
                      placeholder="Departure city or code..."
                      value={sourceStation}
                      onChange={setSourceStation}
                      stations={stations}
                    />
                  </div>

                  {/* Swap Button */}
                  <div className="md:col-span-1 flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={handleSwap}
                      title="Swap Origin and Destination"
                      className="p-3 rounded-full border border-gray-200 bg-gray-50 text-gray-600 hover:bg-rose-50 hover:text-[#C8102E] hover:border-rose-300 transition shadow-sm active:scale-95"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Destination Station */}
                  <div className="md:col-span-4">
                    <StationSelect
                      label="To Station"
                      placeholder="Destination city or code..."
                      value={destStation}
                      onChange={setDestStation}
                      stations={stations}
                    />
                  </div>

                  {/* Journey Date */}
                  <div className="md:col-span-2">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                      Date
                    </label>
                    <input
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      value={journeyDate}
                      onChange={(e) => setJourneyDate(e.target.value)}
                      className="w-full px-3.5 py-3 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E] transition shadow-sm"
                      required
                    />
                  </div>

                  {/* Passengers Count (1 to 6) */}
                  <div className="md:col-span-1">
                    <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#C8102E]" />
                      Pax
                    </label>
                    <select
                      value={passengerCount}
                      onChange={(e) => setPassengerCount(Number(e.target.value))}
                      className="w-full px-2 py-3 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E] transition shadow-sm"
                    >
                      {[1, 2, 3, 4, 5, 6].map((num) => (
                        <option key={num} value={num}>
                          {num}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Bottom Row: Recent Searches & Submit CTA */}
                <div className="mt-6 pt-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Recent Searches */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">
                      Quick Routes:
                    </span>
                    {ACTIVE_DB_ROUTES.slice(0, 3).map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          const src = stations.find((s) => s.station_code === r.fromCode);
                          const dst = stations.find((s) => s.station_code === r.toCode);
                          if (src && dst) {
                            setSourceStation(src);
                            setDestStation(dst);
                          }
                        }}
                        className="px-3 py-1 rounded-lg bg-gray-100 hover:bg-rose-50 hover:text-[#C8102E] text-gray-700 font-semibold border border-gray-200 transition"
                      >
                        {r.fromCode} ➔ {r.toCode}
                      </button>
                    ))}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-sm font-bold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 active:scale-98"
                  >
                    <Search className="w-4 h-4" />
                    SEARCH TRAINS
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: PNR ENQUIRY */}
            {searchTab === 'pnr' && (
              <form onSubmit={handlePnrSearch} className="max-w-2xl mx-auto py-2">
                <div className="text-center mb-5">
                  <h3 className="text-base font-bold text-gray-900">Check Your Booking Status</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your 10-character alphanumeric PNR to view your live reservation details and download e-ticket.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    maxLength={15}
                    placeholder="e.g. RR20261115"
                    value={pnrInput}
                    onChange={(e) => setPnrInput(e.target.value)}
                    className="flex-1 px-4 py-3 bg-white border border-gray-300 rounded-xl text-base font-mono font-bold uppercase tracking-wider text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
                    required
                  />
                  <button
                    type="submit"
                    className="px-8 py-3 bg-[#C8102E] hover:bg-[#A50F27] text-white text-sm font-bold rounded-xl shadow transition flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    GET PNR STATUS
                  </button>
                </div>
              </form>
            )}

            {/* TAB 3: MANAGE BOOKING SHORTCUT */}
            {searchTab === 'manage' && (
              <div className="max-w-2xl mx-auto py-2 text-center">
                <h3 className="text-base font-bold text-gray-900">Manage Your Digital Reservation</h3>
                <p className="text-xs text-gray-500 mt-1 mb-6">
                  Access your upcoming trips, initiate cancellation, or view printable tax-invoice reservation slips.
                </p>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link
                    href="/bookings"
                    className="px-6 py-3 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition flex items-center gap-2"
                  >
                    <Train className="w-4 h-4" />
                    Go to My Bookings
                  </Link>
                  <Link
                    href="/pnr-status"
                    className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl transition flex items-center gap-2"
                  >
                    <QrCode className="w-4 h-4" />
                    Lookup by PNR Locator
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================
          SECTION C: TRAVEL BY TRAIN CATEGORIES (Trenitalia Frecce/Intercity Inspiration)
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 w-full">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
            PREMIUM FLEET CORRIDORS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            Travel Categories & Fleet Classes
          </h2>
          <p className="text-xs text-gray-500 max-w-xl mx-auto mt-2">
            Experience our curated passenger categories designed for high speed, scenic coastlines, and intercity convenience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center font-black mb-4">
              <Train className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-gray-900">Rajdhani Express</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-[#C8102E]">
                HIGH SPEED
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Premier air-conditioned flagship service connecting state capitals to New Delhi with express priority and onboard meals.
            </p>
            <div className="text-xs font-semibold text-gray-700 flex items-center justify-between border-t border-gray-100 pt-3">
              <span>Delhi ⇄ Mumbai</span>
              <span className="text-[#C8102E] font-bold">15h 35m</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-black mb-4">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-gray-900">Superfast Coromandel</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                COASTAL
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Historic long-distance coastal express carrying travellers along the Bay of Bengal between Howrah (Kolkata) and Chennai Central.
            </p>
            <div className="text-xs font-semibold text-gray-700 flex items-center justify-between border-t border-gray-100 pt-3">
              <span>Howrah ⇄ Chennai</span>
              <span className="text-amber-600 font-bold">25h 40m</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-sm hover:shadow-md transition">
            <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-base font-bold text-gray-900">Intercity Express</h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-100 text-sky-800">
                SHUTTLE
              </span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed mb-4">
              Daily fast intercity transit shuttling business executives and students between Chennai Central and Silicon Valley Bengaluru.
            </p>
            <div className="text-xs font-semibold text-gray-700 flex items-center justify-between border-t border-gray-100 pt-3">
              <span>Chennai ⇄ Bengaluru</span>
              <span className="text-sky-600 font-bold">4h 55m</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION D: EXPLORE INDIA — INTERACTIVE MAP
          ======================================================== */}
      <section id="map-explorer" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 w-full scroll-mt-24">
        <IndiaMap
          onSelectStation={handleMapStationSelect}
          selectedSource={sourceStation}
          selectedDestination={destStation}
        />
      </section>

      {/* ========================================================
          SECTION E: DISCOVER INDIA'S DESTINATIONS (Visual Carousel/Grid)
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
              DESTINATION DISCOVERY
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
              Top Indian Travel Destinations
            </h2>
            <p className="text-xs text-gray-500 mt-1 max-w-xl">
              Explore India’s most celebrated cities and historic railway junctions with authentic imagery and curated travel itineraries.
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C8102E] hover:text-[#A50F27] transition"
          >
            Browse All Guides
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Destination Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DESTINATIONS.slice(0, 8).map((dest) => (
            <div
              key={dest.id}
              className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              <div className="relative h-48 w-full overflow-hidden">
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/90 text-gray-900 shadow">
                  {dest.badge}
                </span>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-lg font-black">{dest.name}</h3>
                  <p className="text-xs text-gray-200 truncate">{dest.state}</p>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed mb-3">
                    {dest.description}
                  </p>
                  <div className="text-[11px] font-semibold text-[#C8102E] mb-3">
                    Station: {dest.stationCode} • {dest.stationName}
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/destinations/${dest.id}`}
                    className="text-xs font-bold text-gray-700 hover:text-gray-900 py-1.5"
                  >
                    Explore Guide
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleBookDestination(dest)}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-[#C8102E] text-[#C8102E] hover:text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                  >
                    Book Journey
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================
          SECTION F: POPULAR RAILWAY CORRIDORS (Real DB Trains)
          ======================================================== */}
      <section id="popular-routes" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 w-full scroll-mt-24">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
            ACTIVE RAILWAY CORRIDORS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            Featured Direct Train Routes
          </h2>
          <p className="text-xs text-gray-500 max-w-xl mx-auto mt-2">
            Real trains scheduled and verified directly from the database inventory with real-time seat availability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ACTIVE_DB_ROUTES.map((route) => (
            <div
              key={route.id}
              className="bg-white rounded-2xl overflow-hidden border border-gray-200/90 shadow-sm hover:shadow-lg transition flex flex-col"
            >
              <div className="relative h-40 w-full overflow-hidden">
                <Image
                  src={route.image}
                  alt={route.trainName}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute top-3 left-3 bg-[#C8102E] text-white px-2.5 py-0.5 rounded text-[10px] font-bold">
                  Train #{route.trainNumber}
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-base font-black truncate">{route.trainName}</div>
                  <div className="text-xs text-gray-200">
                    {route.fromName} ➔ {route.toName}
                  </div>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-3 bg-gray-50 p-2.5 rounded-xl">
                    <span className="flex items-center gap-1 font-semibold text-gray-800">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {route.duration}
                    </span>
                    <span className="font-bold text-emerald-700">
                      ₹{route.fare} / passenger
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    {route.highlight}
                  </p>
                </div>

                <Link
                  href={`/trains?source=${route.fromStationId}&destination=${route.toStationId}&date=${tomorrowStr}&passengers=1`}
                  className="w-full py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold text-center transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Search className="w-3.5 h-3.5" />
                  View Availability & Book
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================
          SECTION G: OFFERS & TRAVEL INSPIRATION
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20 w-full">
        <div className="bg-gradient-to-r from-gray-900 to-[#202124] rounded-3xl p-8 sm:p-12 text-white overflow-hidden relative">
          <div className="max-w-2xl relative z-10 mb-8">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
              SPECIAL TRAVEL INSPIRATION
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-1">
              Explore India with RailReserve
            </h2>
            <p className="text-xs text-gray-300 mt-2 leading-relaxed">
              Plan unforgettable weekend escapes, cultural expeditions to historic temples, or group travel with guaranteed 10-minute capacity holds.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {TRAVEL_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="bg-white/10 backdrop-blur-md rounded-2xl overflow-hidden border border-white/15 p-4 flex flex-col justify-between hover:bg-white/15 transition"
              >
                <div>
                  <div className="relative h-32 w-full rounded-xl overflow-hidden mb-3">
                    <Image
                      src={offer.image}
                      alt={offer.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 30vw"
                      className="object-cover"
                    />
                    <span className="absolute top-2 left-2 bg-[#C8102E] text-white px-2 py-0.5 rounded text-[9px] font-black uppercase">
                      {offer.tag}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{offer.title}</h3>
                  <p className="text-[11px] text-gray-300 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <Link
                  href={offer.link}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-rose-300 hover:text-white"
                >
                  Learn More
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================
          SECTION H: WHY RAILRESERVE PLATFORM
          ======================================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-24 w-full">
        <div className="text-center mb-10">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
            TECHNICAL FOUNDATION
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
            Why Book with RailReserve?
          </h2>
          <p className="text-xs text-gray-500 max-w-xl mx-auto mt-2">
            Engineered for high-concurrency database integrity, verified payment reconciliation, and instant electronic reservation slips.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-[#C8102E] flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Row-Level Seat Locking</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Atomic MySQL transactions with <code className="text-gray-700 bg-gray-100 px-1 py-0.5 rounded">SELECT FOR UPDATE</code> prevent any duplicate bookings during concurrent spikes.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">10-Minute Hold Expiry</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Seats are held for exactly 10 minutes while you complete checkout. If abandoned, capacity is automatically restored to other passengers.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-4">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Razorpay Integration</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Standard UPI, Card, and Netbanking verification with server-side HMAC-SHA256 signature verification and idempotent webhooks.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-4">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Printable Digital E-Ticket</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Instant PDF/Print-ready Electronic Reservation Slip (ERS) formatted to official Indian Railway standards with unique PNR locator.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
