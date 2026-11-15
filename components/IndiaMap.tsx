'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DESTINATIONS, ACTIVE_DB_ROUTES, Destination } from '@/lib/data/india-destinations';
import { MapPin, Navigation, ArrowRight, CheckCircle2, AlertCircle, Compass, Train, Info } from 'lucide-react';
import type { Station } from '@/types';

interface IndiaMapProps {
  onSelectStation?: (station: Station, type: 'source' | 'destination') => void;
  selectedSource?: Station | null;
  selectedDestination?: Station | null;
}

export default function IndiaMap({
  onSelectStation,
  selectedSource,
  selectedDestination,
}: IndiaMapProps) {
  const [activeCityId, setActiveCityId] = useState<string>('new-delhi');
  const [filterMode, setFilterMode] = useState<'all' | 'active' | 'discovery'>('all');

  const activeDestination = DESTINATIONS.find((d) => d.id === activeCityId) || DESTINATIONS[0];

  // Filter markers based on selected mode
  const displayedDestinations = DESTINATIONS.filter((d) => {
    if (filterMode === 'active') return d.isDbStation;
    if (filterMode === 'discovery') return !d.isDbStation;
    return true;
  });

  // Check if current source & destination has direct DB route
  const activeRouteMatch = ACTIVE_DB_ROUTES.find(
    (r) =>
      (selectedSource && r.fromCode === selectedSource.station_code &&
       selectedDestination && r.toCode === selectedDestination.station_code)
  );

  // Active route coordinates between 5 DB stations for background SVG lines
  const routePolylines = [
    // NDLS (212, 204) to MMCT (130, 418)
    { from: 'NDLS', to: 'MMCT', path: 'M 212 204 Q 160 300 130 418', name: 'Rajdhani Corridor' },
    // HWH (418, 337) to MAS (268, 547)
    { from: 'HWH', to: 'MAS', path: 'M 418 337 Q 370 450 268 547', name: 'Coromandel Coastal Route' },
    // MAS (268, 547) to SBC (218, 550)
    { from: 'MAS', to: 'SBC', path: 'M 268 547 L 218 550', name: 'Bengaluru Express Shuttle' }
  ];

  const handleSelectFrom = (dest: Destination) => {
    if (onSelectStation && dest.stationId) {
      onSelectStation(
        {
          station_id: dest.stationId,
          station_name: dest.stationName,
          station_code: dest.stationCode,
          city: dest.name,
        },
        'source'
      );
    }
  };

  const handleSelectTo = (dest: Destination) => {
    if (onSelectStation && dest.stationId) {
      onSelectStation(
        {
          station_id: dest.stationId,
          station_name: dest.stationName,
          station_code: dest.stationCode,
          city: dest.name,
        },
        'destination'
      );
    }
  };

  return (
    <div className="w-full bg-white rounded-3xl border border-gray-200/80 shadow-xl overflow-hidden">
      {/* Header bar */}
      <div className="p-6 sm:p-8 bg-gradient-to-r from-gray-900 via-gray-800 to-[#202124] text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C8102E] text-white">
              <Compass className="w-3 h-3" />
              INTERACTIVE RAILWAY MAP
            </span>
            <span className="text-xs text-gray-400">Trenitalia-Style Network Explorer</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            Explore India&apos;s National Rail Network
          </h3>
          <p className="text-xs text-gray-300 mt-1 max-w-xl leading-relaxed">
            Select a station pin to inspect live railway connectivity, view regional travel highlights, or populate your journey search directly from the interactive map.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-white/10 rounded-xl backdrop-blur-sm self-start md:self-center text-xs">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              filterMode === 'all' ? 'bg-[#C8102E] text-white shadow' : 'text-gray-300 hover:text-white'
            }`}
          >
            All Cities
          </button>
          <button
            onClick={() => setFilterMode('active')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              filterMode === 'active' ? 'bg-[#C8102E] text-white shadow' : 'text-gray-300 hover:text-white'
            }`}
          >
            Active DB Hubs (5)
          </button>
          <button
            onClick={() => setFilterMode('discovery')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition ${
              filterMode === 'discovery' ? 'bg-[#C8102E] text-white shadow' : 'text-gray-300 hover:text-white'
            }`}
          >
            Discovery Hubs
          </button>
        </div>
      </div>

      {/* Main Map Body: SVG Map + Destination Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[580px] bg-[#F8FAFC]">
        {/* Left Side: SVG Map Graphic */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col items-center justify-center relative overflow-hidden bg-radial from-white to-slate-100">
          {/* Legend */}
          <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-gray-200 shadow-sm text-[11px]">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#C8102E] ring-2 ring-rose-200" />
              <span className="font-semibold text-gray-800">Active Direct DB Station</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="font-medium text-gray-600">Travel Discovery Hub</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-0.5 bg-[#C8102E] border-t border-dashed border-[#C8102E]" />
              <span className="font-medium text-gray-600">Active Railway Route</span>
            </div>
          </div>

          {/* SVG Map Container */}
          <div className="w-full max-w-[520px] aspect-[600/700] relative">
            <svg
              viewBox="0 0 600 700"
              className="w-full h-full drop-shadow-md select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                {/* Glow filter for active stations */}
                <filter id="red-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#C8102E" />
                  <stop offset="100%" stopColor="#E25822" />
                </linearGradient>
                <pattern id="gridPattern" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#E2E8F0" strokeWidth="0.75" />
                </pattern>
              </defs>

              {/* Decorative Subtle Grid Background */}
              <rect x="0" y="0" width="600" height="700" fill="url(#gridPattern)" opacity="0.6" />

              {/* Stylized India Landmass Outline */}
              <path
                d="M 210,50
                   C 230,55 260,70 280,85
                   C 270,110 260,135 290,145
                   C 330,155 370,140 400,165
                   C 430,175 480,150 510,160
                   C 535,170 545,200 535,225
                   C 525,250 495,255 470,270
                   C 440,285 410,275 390,305
                   C 400,320 430,330 425,355
                   C 410,380 380,410 360,440
                   C 340,470 310,510 285,550
                   C 260,590 235,630 215,660
                   C 200,645 185,610 170,575
                   C 155,540 145,500 140,460
                   C 130,430 115,410 95,385
                   C 75,360 45,340 50,315
                   C 55,290 85,280 100,260
                   C 115,240 120,210 135,185
                   C 150,160 170,120 185,90
                   Z"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="transition-all duration-300 hover:stroke-[#C8102E]/40"
              />

              {/* Subcontinental Internal Zones / River Corridors */}
              <path
                d="M 135,185 C 190,220 280,240 410,275"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M 95,385 C 160,390 260,420 360,440"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Active Railway Routes in DB */}
              {routePolylines.map((route, idx) => (
                <g key={idx}>
                  {/* Glow outline */}
                  <path
                    d={route.path}
                    fill="none"
                    stroke="#C8102E"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity="0.8"
                  />
                  {/* Dashed animated overlay */}
                  <path
                    d={route.path}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.5"
                    strokeDasharray="6 6"
                    strokeLinecap="round"
                    className="animate-pulse"
                  />
                </g>
              ))}

              {/* Station Markers */}
              {displayedDestinations.map((dest) => {
                const isSelected = activeCityId === dest.id;
                const isSource = selectedSource?.station_code === dest.stationCode;
                const isDest = selectedDestination?.station_code === dest.stationCode;

                return (
                  <g
                    key={dest.id}
                    className="cursor-pointer group"
                    onClick={() => setActiveCityId(dest.id)}
                  >
                    {/* Pulsing ring for selected or active DB station */}
                    {(isSelected || isSource || isDest) && (
                      <circle
                        cx={dest.mapCoords.x}
                        cy={dest.mapCoords.y}
                        r={dest.isDbStation ? 16 : 12}
                        fill={isSelected ? '#C8102E' : '#202124'}
                        opacity="0.25"
                        className="animate-ping"
                      />
                    )}

                    {/* Outer Circle */}
                    <circle
                      cx={dest.mapCoords.x}
                      cy={dest.mapCoords.y}
                      r={isSelected ? 9 : dest.isDbStation ? 7 : 5}
                      fill={
                        isSource
                          ? '#16834A'
                          : isDest
                          ? '#C8102E'
                          : dest.isDbStation
                          ? '#C8102E'
                          : '#F59E0B'
                      }
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? 3 : 2}
                      filter={dest.isDbStation ? 'url(#red-glow)' : undefined}
                      className="transition-all duration-200 group-hover:scale-125"
                    />

                    {/* Center Dot */}
                    <circle
                      cx={dest.mapCoords.x}
                      cy={dest.mapCoords.y}
                      r={dest.isDbStation ? 2.5 : 2}
                      fill="#FFFFFF"
                    />

                    {/* Station Name Label */}
                    <text
                      x={dest.mapCoords.x + 10}
                      y={dest.mapCoords.y + 4}
                      className={`text-[11px] font-bold select-none transition-all duration-150 ${
                        isSelected
                          ? 'fill-[#C8102E] font-black text-xs'
                          : dest.isDbStation
                          ? 'fill-gray-900 group-hover:fill-[#C8102E]'
                          : 'fill-gray-500 group-hover:fill-gray-900'
                      }`}
                    >
                      {dest.name}
                      <tspan
                        dx="3"
                        className={`text-[9px] font-mono font-normal ${
                          dest.isDbStation ? 'fill-[#C8102E]' : 'fill-gray-400'
                        }`}
                      >
                        ({dest.stationCode})
                      </tspan>
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="text-[11px] text-gray-500 mt-2 text-center">
            Click any pin to inspect station corridors and launch journey booking.
          </div>
        </div>

        {/* Right Side: Destination Inspector Panel */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white border-t lg:border-t-0 lg:border-l border-gray-200">
          <div>
            {/* Image Header with Badge */}
            <div className="relative h-48 w-full rounded-2xl overflow-hidden mb-5 shadow-inner">
              <Image
                src={activeDestination.image}
                alt={activeDestination.name}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C8102E] text-white shadow-md">
                  {activeDestination.badge}
                </span>
                {activeDestination.isDbStation ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-600 text-white shadow-md flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Direct Trains
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-white shadow-md">
                    Discovery Hub
                  </span>
                )}
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <h4 className="text-xl font-black">{activeDestination.name}</h4>
                <p className="text-xs text-gray-200 font-medium truncate">{activeDestination.stationName}</p>
              </div>
            </div>

            {/* City Tagline & Description */}
            <div className="space-y-3 mb-5">
              <p className="text-xs font-semibold text-[#C8102E] uppercase tracking-wider">
                {activeDestination.tagline}
              </p>
              <p className="text-xs text-gray-600 leading-relaxed">
                {activeDestination.description}
              </p>
            </div>

            {/* Direct Routes / Connectivity */}
            <div className="bg-gray-50 rounded-xl p-3.5 border border-gray-200/80 mb-5">
              <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <Train className="w-3.5 h-3.5 text-[#C8102E]" />
                Direct Rail Connectivity
              </div>
              <ul className="space-y-1.5">
                {activeDestination.directRoutes.map((route, i) => (
                  <li key={i} className="text-xs text-gray-800 font-medium flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E]" />
                    {route}
                  </li>
                ))}
              </ul>
            </div>

            {/* Highlights Chips */}
            <div className="mb-5">
              <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                Top Sights & Landmarks
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeDestination.attractions.slice(0, 3).map((a, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200"
                  >
                    {a.name}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            {activeDestination.isDbStation ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectFrom(activeDestination)}
                  className="w-full py-2.5 px-3 bg-white hover:bg-rose-50 text-[#C8102E] border border-[#C8102E] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Book from here
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectTo(activeDestination)}
                  className="w-full py-2.5 px-3 bg-[#C8102E] hover:bg-[#A50F27] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Book to here
                </button>
              </div>
            ) : (
              <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  Discovery destination. Explore attractions or travel via nearest major hub (Delhi NDLS, Mumbai MMCT, etc.).
                </span>
              </div>
            )}

            <Link
              href={`/destinations/${activeDestination.id}`}
              className="w-full py-2.5 px-3 text-center text-xs font-semibold text-gray-600 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition flex items-center justify-center gap-1"
            >
              View Full City Travel Guide
              <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>

      {/* Dynamic Route Notification Banner if source and destination selected */}
      {selectedSource && selectedDestination && (
        <div className="px-6 py-4 bg-rose-50 border-t border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-900">
              Selected Route: {selectedSource.city} ({selectedSource.station_code}) ➔ {selectedDestination.city} ({selectedDestination.station_code})
            </span>
            {activeRouteMatch ? (
              <span className="px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                Direct Train Available ({activeRouteMatch.trainName})
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded font-medium bg-amber-100 text-amber-800 border border-amber-200">
                Direct train not configured in database
              </span>
            )}
          </div>
          {activeRouteMatch && (
            <Link
              href={`/trains?from=${selectedSource.station_id}&to=${selectedDestination.station_id}&date=${new Date().toISOString().split('T')[0]}`}
              className="px-4 py-2 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold rounded-lg transition"
            >
              Search Trains on this Route
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
