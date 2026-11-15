'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DESTINATIONS, Destination } from '@/lib/data/india-destinations';
import { MapPin, ArrowRight, Search, CheckCircle2, Compass, Train } from 'lucide-react';

export default function DestinationsPage() {
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const regions = ['All', 'North', 'South', 'West', 'East'];

  const filteredDestinations = DESTINATIONS.filter((d) => {
    const matchesRegion = selectedRegion === 'All' || d.region === selectedRegion;
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.stationCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-r from-gray-950 via-gray-900 to-[#202124] text-white py-16 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#C8102E] text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
            <Compass className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-white">DESTINATION DISCOVERY HUB</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Explore Indian Railway Destinations
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-gray-300 font-normal mt-3 leading-relaxed">
            From the bustling Art Deco seafronts of Mumbai to the sacred ghats of Varanasi and the tech corridors of Bengaluru. Discover each city&apos;s heritage, attractions, and rail connectivity.
          </p>

          {/* Quick Search & Filters */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search by city, state, or station code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8102E]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Region Filter Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-gray-200">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">
            Filter Region:
          </span>
          {regions.map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                selectedRegion === region
                  ? 'bg-[#C8102E] text-white shadow'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {region} {region !== 'All' && 'India'}
            </button>
          ))}
        </div>

        {/* Destination Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
          {filteredDestinations.map((dest) => (
            <div
              key={dest.id}
              className="bg-white rounded-2xl overflow-hidden border border-gray-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              {/* Image Container */}
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={dest.image}
                  alt={dest.name}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C8102E] text-white shadow-md">
                    {dest.badge}
                  </span>
                  {dest.isDbStation && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-md flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Direct Trains
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-2xl font-black">{dest.name}</h3>
                  <p className="text-xs text-gray-200 font-medium">
                    {dest.state} • Station Code: <span className="font-mono font-bold text-amber-300">{dest.stationCode}</span>
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-[#C8102E] uppercase tracking-wider mb-2">
                    {dest.tagline}
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed mb-4">
                    {dest.description}
                  </p>

                  {/* Station and Routes */}
                  <div className="bg-gray-50 rounded-xl p-3 border border-gray-200/80 mb-4 text-xs">
                    <div className="font-bold text-gray-900 mb-1 flex items-center gap-1.5">
                      <Train className="w-3.5 h-3.5 text-[#C8102E]" />
                      {dest.stationName}
                    </div>
                    <div className="text-gray-500 text-[11px]">
                      {dest.directRoutes.join(' • ')}
                    </div>
                  </div>

                  {/* Top Attractions preview */}
                  <div className="mb-4">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1.5">
                      Must Visit Attractions:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {dest.attractions.slice(0, 3).map((a, i) => (
                        <span key={i} className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded font-medium">
                          {a.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card CTA */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                  <Link
                    href={`/destinations/${dest.id}`}
                    className="text-xs font-bold text-gray-700 hover:text-[#C8102E] flex items-center gap-1 transition"
                  >
                    Complete City Guide
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  {dest.isDbStation ? (
                    <Link
                      href={`/?to=${dest.stationId}#search-panel`}
                      className="px-4 py-2 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold shadow-sm transition"
                    >
                      Book Journey
                    </Link>
                  ) : (
                    <Link
                      href={`/destinations/${dest.id}`}
                      className="px-3 py-1.5 bg-gray-100 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-200 transition"
                    >
                      Explore Hub
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredDestinations.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-200 my-8">
            <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-gray-900">No destinations found</h3>
            <p className="text-xs text-gray-500 mt-1">
              Try adjusting your search query or switching regions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
