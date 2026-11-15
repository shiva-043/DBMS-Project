import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DESTINATIONS } from '@/lib/data/india-destinations';
import {
  MapPin,
  Train,
  Calendar,
  Utensils,
  Landmark,
  ArrowRight,
  ChevronLeft,
  CheckCircle2,
  Clock,
  Sparkles,
  Info
} from 'lucide-react';

interface CityPageProps {
  params: {
    city: string;
  };
}

export async function generateStaticParams() {
  return DESTINATIONS.map((d) => ({
    city: d.id,
  }));
}

export default function CityDetailPage({ params }: CityPageProps) {
  const destination = DESTINATIONS.find((d) => d.id === params.city);

  if (!destination) {
    notFound();
  }

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* City Hero */}
      <section className="relative min-h-[460px] lg:min-h-[520px] flex items-end text-white overflow-hidden">
        <Image
          src={destination.heroImage}
          alt={destination.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center filter brightness-[0.7]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative z-10 w-full">
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-300 hover:text-white mb-6 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md border border-white/20 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to All Destinations
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#C8102E] text-white shadow-md">
              {destination.badge}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/20 backdrop-blur-md text-white border border-white/20">
              {destination.region} India • {destination.state}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white drop-shadow-md">
            {destination.name}
          </h1>

          <p className="text-base sm:text-xl font-medium text-rose-200 mt-2 max-w-2xl drop-shadow">
            {destination.tagline}
          </p>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Overview, Attractions, Cuisine */}
          <div className="lg:col-span-8 space-y-8">
            {/* About City */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
              <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#C8102E]" />
                About {destination.name}
              </h2>
              <p className="text-sm text-gray-600 leading-relaxed">
                {destination.description}
              </p>

              <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/70">
                  <div className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">
                    Best Season to Visit
                  </div>
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#C8102E]" />
                    {destination.bestTimeToVisit}
                  </div>
                </div>

                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200/70">
                  <div className="font-bold text-gray-400 uppercase tracking-wider text-[10px] mb-1">
                    Primary Rail Hub
                  </div>
                  <div className="text-sm font-bold text-gray-900 flex items-center gap-1.5">
                    <Train className="w-4 h-4 text-[#C8102E]" />
                    {destination.stationCode} — {destination.stationName}
                  </div>
                </div>
              </div>
            </div>

            {/* Attractions */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
              <h2 className="text-xl font-black text-gray-900 tracking-tight mb-6 flex items-center gap-2">
                <Landmark className="w-5 h-5 text-[#C8102E]" />
                Top Sights & Historic Landmarks
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {destination.attractions.map((attraction, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 hover:bg-rose-50/40 hover:border-rose-200 transition"
                  >
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-[#C8102E] inline-block mb-2">
                      {attraction.category}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {attraction.name}
                    </h3>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {attraction.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Local Delicacies */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm">
              <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4 flex items-center gap-2">
                <Utensils className="w-5 h-5 text-[#C8102E]" />
                Culinary Highlights of {destination.name}
              </h2>
              <p className="text-xs text-gray-500 mb-4">
                Don&apos;t leave without sampling the signature regional dishes and famous street specialities:
              </p>
              <div className="flex flex-wrap gap-2">
                {destination.cuisine.map((food, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-xl bg-gray-100 text-gray-800 text-xs font-semibold border border-gray-200"
                  >
                    🍴 {food}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Railway Hub Box & Booking CTA */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm sticky top-28">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" />
                <span className="text-[11px] font-bold text-[#C8102E] uppercase tracking-wider">
                  Railway Junction Details
                </span>
              </div>

              <h3 className="text-xl font-black text-gray-900 mb-1">
                {destination.stationName}
              </h3>
              <p className="text-xs font-mono font-bold text-gray-500 mb-6">
                STATION CODE: {destination.stationCode}
              </p>

              <div className="space-y-4 mb-6 text-xs">
                <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/80">
                  <div className="font-bold text-gray-700 uppercase tracking-wider text-[10px] mb-1">
                    Direct Railway Connections
                  </div>
                  <ul className="space-y-1.5 mt-2">
                    {destination.directRoutes.map((r, i) => (
                      <li key={i} className="text-gray-900 font-semibold flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                {destination.isDbStation ? (
                  <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Live database station with real scheduled trains and instant seat booking capability.
                    </span>
                  </div>
                ) : (
                  <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <span>
                      Travel discovery station. Trains can be booked from major connecting hubs like New Delhi (NDLS) or Mumbai Central (MMCT).
                    </span>
                  </div>
                )}
              </div>

              {/* Booking CTA Button */}
              {destination.isDbStation ? (
                <Link
                  href={`/?to=${destination.stationId}#search-panel`}
                  className="w-full py-3.5 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold text-center shadow-md transition flex items-center justify-center gap-2"
                >
                  <Train className="w-4 h-4" />
                  BOOK TRAIN TO {destination.name.toUpperCase()}
                </Link>
              ) : (
                <Link
                  href="/#search-panel"
                  className="w-full py-3.5 bg-gray-900 hover:bg-black text-white rounded-xl text-xs font-bold text-center shadow-md transition flex items-center justify-center gap-2"
                >
                  <Train className="w-4 h-4" />
                  SEARCH CONNECTING TRAINS
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
