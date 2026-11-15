import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Tag, Sparkles, Train, ArrowRight, ShieldAlert, Users, Calendar, Compass } from 'lucide-react';
import { TRAVEL_OFFERS } from '@/lib/data/india-destinations';

export default function OffersPage() {
  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-gray-950 via-gray-900 to-[#202124] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-rose-300 text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
            <Tag className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>TRAVEL OFFERS & INSPIRATION</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Curated Railway Journeys & Seasonal Breaks
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-gray-300 font-normal mt-3 leading-relaxed">
            Discover inspired railway itineraries across India’s premier corridors. Enjoy guaranteed 10-minute capacity holds, direct point-to-point fares, and instant digital tickets.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {/* Transparent Policy Notice */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200/90 shadow-sm mb-10 flex items-start gap-3 text-xs text-gray-600">
          <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-gray-900 font-bold block mb-0.5">Transparent Fare Policy:</strong>
            RailReserve operates with real database fares without fake countdown coupons or phantom discounts. Promotional categories below highlight natural schedule conveniences and group booking advantages.
          </div>
        </div>

        {/* Featured Offers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TRAVEL_OFFERS.map((offer) => (
            <div
              key={offer.id}
              id={offer.id.replace('-escape', '').replace('-tours', '').replace('-corridors', '')}
              className="bg-white rounded-3xl overflow-hidden border border-gray-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group scroll-mt-28"
            >
              <div className="relative h-56 w-full overflow-hidden">
                <Image
                  src={offer.image}
                  alt={offer.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute top-4 left-4 bg-[#C8102E] text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow">
                  {offer.tag}
                </span>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <h3 className="text-xl font-black">{offer.title}</h3>
                  <p className="text-xs text-gray-200 font-medium">{offer.subtitle}</p>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <p className="text-xs text-gray-600 leading-relaxed mb-6">
                  {offer.description}
                </p>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    Instant Booking
                  </span>
                  <Link
                    href="/#search-panel"
                    className="px-4 py-2 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
                  >
                    Search Trains
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Group Travel Spotlight */}
        <div className="mt-12 bg-white rounded-3xl p-8 sm:p-10 border border-gray-200/90 shadow-sm flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-xl">
            <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 text-[#C8102E] border border-rose-200 inline-block">
              TRAVEL TOGETHER
            </span>
            <h2 className="text-2xl font-black text-gray-900 tracking-tight">
              Group Booking for up to 6 Passengers
            </h2>
            <p className="text-xs text-gray-600 leading-relaxed">
              Book journeys for your whole family or travel group on a single reservation. All passengers receive identical PNR locators and atomic capacity hold protection.
            </p>
          </div>

          <Link
            href="/#search-panel"
            className="px-8 py-3.5 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md flex-shrink-0"
          >
            <Users className="w-4 h-4" />
            BOOK A GROUP JOURNEY
          </Link>
        </div>
      </div>
    </div>
  );
}
