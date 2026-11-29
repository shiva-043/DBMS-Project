'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { DESTINATIONS, ACTIVE_DB_ROUTES, Destination } from '@/lib/data/india-destinations';
import {
  MapPin,
  Navigation,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Compass,
  Train,
  Info,
  RotateCcw,
  Sparkles,
  Calendar,
  Clock
} from 'lucide-react';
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
  // Selection cycle:
  // 1st click -> startStation
  // 2nd click -> endStation
  // 3rd click -> new startStation (and clears endStation)
  const [startStation, setStartStation] = useState<Station | null>(selectedSource || null);
  const [endStation, setEndStation] = useState<Station | null>(selectedDestination || null);
  const [hoveredDest, setHoveredDest] = useState<Destination | null>(null);

  // Sync with external props if provided
  useEffect(() => {
    if (selectedSource) setStartStation(selectedSource);
  }, [selectedSource]);

  useEffect(() => {
    if (selectedDestination) setEndStation(selectedDestination);
  }, [selectedDestination]);

  // Handle station pin click
  const handleStationClick = (dest: Destination) => {
    const clickedStation: Station = {
      station_id: dest.stationId || (dest.id === 'jaipur' ? 101 : dest.id === 'agra' ? 102 : dest.id === 'varanasi' ? 103 : dest.id === 'hyderabad' ? 104 : 105),
      station_name: dest.stationName,
      station_code: dest.stationCode,
      city: dest.name,
    };

    // Cycle rule:
    // If no startStation, OR if both start and end are already selected:
    // This click becomes the new STARTING POINT!
    if (!startStation || (startStation && endStation)) {
      setStartStation(clickedStation);
      setEndStation(null);
      if (onSelectStation) {
        onSelectStation(clickedStation, 'source');
      }
    } else if (startStation && !endStation) {
      // If user clicked the same station as start, keep it
      if (startStation.station_code === clickedStation.station_code) {
        return;
      }
      // This click becomes the ENDING POINT!
      setEndStation(clickedStation);
      if (onSelectStation) {
        onSelectStation(clickedStation, 'destination');
      }
    }
  };

  const handleReset = () => {
    setStartStation(null);
    setEndStation(null);
    if (onSelectStation) {
      onSelectStation(null as any, 'source');
      onSelectStation(null as any, 'destination');
    }
  };

  // Find destination records for selected stations to get SVG coordinates
  const startDest = startStation ? DESTINATIONS.find((d) => d.stationCode === startStation.station_code) : null;
  const endDest = endStation ? DESTINATIONS.find((d) => d.stationCode === endStation.station_code) : null;

  // Check if selected pair matches an active direct DB route
  const activeRouteMatch = ACTIVE_DB_ROUTES.find(
    (r) =>
      startStation &&
      endStation &&
      r.fromCode === startStation.station_code &&
      r.toCode === endStation.station_code
  );

  // Active base railway corridors in DB:
  // 1. NDLS (281, 284) to MMCT (183, 565)
  // 2. NDLS (281, 284) to JP (249, 334)
  // 3. NDLS (281, 284) to AGC (299, 326)
  // 4. NDLS (281, 284) to VNS (410, 380)
  // 5. MMCT (183, 565) to ADI (177, 447)
  // 6. MMCT (183, 565) to MAO (209, 673)
  // 7. HWH (530, 460) to MAS (350, 737)
  // 8. MAS (350, 737) to SBC (290, 740)
  // 9. HYB (310, 612) to SBC (290, 740)
  const baseTracks = [
    { from: 'NDLS', to: 'MMCT', path: 'M 281 284 Q 210 410 183 565', name: 'Western Rajdhani Trunk' },
    { from: 'NDLS', to: 'JP', path: 'M 281 284 L 249 334', name: 'Pink City Shatabdi' },
    { from: 'NDLS', to: 'AGC', path: 'M 281 284 L 299 326', name: 'Taj Corridor' },
    { from: 'NDLS', to: 'VNS', path: 'M 281 284 Q 345 320 410 380', name: 'Vande Bharat Gangetic Line' },
    { from: 'MMCT', to: 'ADI', path: 'M 183 565 L 177 447', name: 'Western Shatabdi Corridor' },
    { from: 'MMCT', to: 'MAO', path: 'M 183 565 Q 195 620 209 673', name: 'Konkan Coastal Line' },
    { from: 'HWH', to: 'MAS', path: 'M 530 460 Q 450 600 350 737', name: 'Coromandel Coastal Route' },
    { from: 'MAS', to: 'SBC', path: 'M 350 737 L 290 740', name: 'Bengaluru Express Shuttle' },
    { from: 'HYB', to: 'SBC', path: 'M 310 612 L 290 740', name: 'Deccan Kacheguda Line' }
  ];

  // Dynamic route path between startStation and endStation
  let dynamicRoutePath = '';
  if (startDest && endDest) {
    const x1 = startDest.mapCoords.x;
    const y1 = startDest.mapCoords.y;
    const x2 = endDest.mapCoords.x;
    const y2 = endDest.mapCoords.y;
    const midX = (x1 + x2) / 2 + (y2 - y1) * 0.12;
    const midY = (y1 + y2) / 2 - (x2 - x1) * 0.12;
    dynamicRoutePath = `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`;
  }

  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  return (
    <div className="w-full bg-white rounded-3xl border border-gray-200/90 shadow-2xl overflow-hidden">
      {/* Top Banner & Instructions */}
      <div className="p-6 sm:p-8 bg-[#202124] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b-4 border-[#C8102E]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#C8102E] text-white shadow-sm">
              <Compass className="w-3.5 h-3.5" />
              COMPLETE INDIA RAILWAY MAP
            </span>
            <span className="text-xs text-gray-400">Interactive Route Selection</span>
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Click Map to Select Journey Route
          </h3>
          <p className="text-xs text-gray-300 mt-1.5 max-w-2xl leading-relaxed">
            <span className="font-bold text-emerald-400">1st Click:</span> Starting Station &nbsp;•&nbsp;{' '}
            <span className="font-bold text-rose-400">2nd Click:</span> Destination Station &nbsp;•&nbsp;{' '}
            <span className="font-bold text-amber-300">3rd Click:</span> Starts new route cycle
          </p>
        </div>

        {/* Reset Selection Button */}
        {(startStation || endStation) && (
          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-center px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 border border-white/20"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Selection
          </button>
        )}
      </div>

      {/* Dynamic Route Indicator Strip */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-gray-500 font-bold uppercase text-[10px]">Starting Point:</span>
            {startStation ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-900 font-bold border border-emerald-300">
                <span className="w-2 h-2 rounded-full bg-emerald-600" />
                {startStation.city} ({startStation.station_code})
              </span>
            ) : (
              <span className="px-3 py-1 rounded-xl bg-gray-200 text-gray-500 font-medium italic">
                Click any city pin on map
              </span>
            )}
          </div>

          <ArrowRight className="w-4 h-4 text-gray-400 hidden sm:block" />

          <div className="flex items-center gap-2">
            <span className="text-gray-500 font-bold uppercase text-[10px]">Ending Point:</span>
            {endStation ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-100 text-rose-900 font-bold border border-rose-300">
                <span className="w-2 h-2 rounded-full bg-[#C8102E]" />
                {endStation.city} ({endStation.station_code})
              </span>
            ) : (
              <span className="px-3 py-1 rounded-xl bg-gray-200 text-gray-500 font-medium italic">
                {startStation ? 'Click destination pin on map' : 'Waiting for start...'}
              </span>
            )}
          </div>
        </div>

        {/* Action Button if both selected */}
        {startStation && endStation && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {activeRouteMatch ? (
              <Link
                href={`/trains?source=${activeRouteMatch.fromStationId}&destination=${activeRouteMatch.toStationId}&date=${tomorrowStr}`}
                className="w-full sm:w-auto px-5 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white text-xs font-bold rounded-xl shadow transition flex items-center justify-center gap-1.5 animate-bounce"
              >
                <Train className="w-3.5 h-3.5" />
                Book Direct Train ({activeRouteMatch.trainName})
              </Link>
            ) : (
              <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                Direct service not configured for this pair. Try Delhi ⇄ Jaipur, Delhi ⇄ Varanasi, Delhi ⇄ Agra, Mumbai ⇄ Ahmedabad, Mumbai ⇄ Goa, Hyderabad ⇄ Bengaluru, or Delhi ⇄ Mumbai.
              </span>
            )}
          </div>
        )}
      </div>

      {/* Main Map Canvas */}
      <div className="relative w-full bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden select-none">
        {/* Floating Guide / Legend */}
        <div className="absolute top-6 left-6 z-10 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-gray-200 shadow-md text-xs space-y-1.5 pointer-events-none">
          <div className="font-bold text-gray-900 text-[11px] uppercase tracking-wider mb-1">
            Map Legend
          </div>
          <div className="flex items-center gap-2 text-gray-700">
            <span className="w-3 h-3 rounded-full bg-[#C8102E] ring-2 ring-rose-200" />
            <span>Active Rail Hub (Database)</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span>Tourist Discovery Hub</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <span className="w-6 h-1 bg-[#C8102E] rounded-full" />
            <span>Scheduled Railway Corridor</span>
          </div>
        </div>

        {/* Complete India Map SVG Container */}
        <div className="w-full max-w-[760px] aspect-[800/950] relative">
          <svg
            viewBox="0 0 800 950"
            className="w-full h-full drop-shadow-xl"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              {/* Radial gradient for the ocean / background */}
              <radialGradient id="oceanGrad" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#EEF2F6" />
              </radialGradient>

              {/* Red glow filter for railway nodes */}
              <filter id="glow-red" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Green glow for starting point */}
              <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Subtle background grid pattern */}
              <pattern id="indiaGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="0.8" />
              </pattern>
            </defs>

            {/* Backdrop */}
            <rect x="0" y="0" width="800" height="950" fill="url(#oceanGrad)" />
            <rect x="0" y="0" width="800" height="950" fill="url(#indiaGrid)" opacity="0.7" />

            {/* Complete, Full Geographic Outline of India */}
            {/* Covers: Ladakh, Kashmir, Punjab, Rajasthan, Gujarat (Kutch + Saurashtra), Maharashtra, Goa, Karnataka, Kerala, Kanyakumari, Tamil Nadu, Andhra, Odisha, Bengal, and complete North-East (Sikkim, Assam, Arunachal, Nagaland, Manipur, Mizoram, Tripura, Meghalaya) */}
            <path
              d="M 365,45
                 C 390,55 420,70 435,95
                 C 450,120 445,150 435,175
                 C 438,195 450,215 460,230
                 C 485,245 515,260 540,270
                 C 544,250 552,245 558,255
                 C 562,268 560,275 565,278
                 C 590,280 605,275 625,260
                 C 655,240 700,235 735,250
                 C 755,265 765,280 760,295
                 C 750,335 735,380 725,430
                 C 715,465 700,480 690,465
                 C 675,445 670,415 655,425
                 C 645,435 640,410 635,385
                 C 630,360 610,355 585,360
                 C 565,375 555,420 550,455
                 C 548,475 540,480 525,495
                 C 490,525 455,570 425,625
                 C 395,675 365,730 350,765
                 C 335,800 325,835 328,860
                 C 315,885 295,905 280,915
                 C 270,900 255,860 240,805
                 C 225,750 210,690 200,635
                 C 192,575 188,520 185,485
                 C 180,470 190,485 195,505
                 C 190,525 170,540 145,535
                 C 115,530 90,505 85,465
                 C 82,435 105,425 115,415
                 C 90,390 75,365 80,345
                 C 88,330 115,325 130,295
                 C 150,255 175,215 195,185
                 C 215,155 240,120 255,90
                 C 275,65 305,50 335,45
                 Z"
              fill="#FFFFFF"
              stroke="#CBD5E1"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-colors duration-300 hover:stroke-[#C8102E]/50"
            />

            {/* Lakshadweep Islands (Arabian Sea) */}
            <g fill="#CBD5E1">
              <ellipse cx="160" cy="785" rx="4" ry="7" />
              <ellipse cx="168" cy="815" rx="5" ry="9" />
              <ellipse cx="178" cy="850" rx="4" ry="6" />
              <text x="135" y="820" className="text-[9px] font-bold fill-gray-400 select-none">Lakshadweep</text>
            </g>

            {/* Andaman & Nicobar Islands (Bay of Bengal) */}
            <g fill="#CBD5E1">
              <ellipse cx="665" cy="680" rx="4" ry="10" />
              <ellipse cx="668" cy="710" rx="5" ry="14" />
              <ellipse cx="670" cy="745" rx="4" ry="8" />
              <ellipse cx="685" cy="815" rx="4" ry="6" />
              <ellipse cx="695" cy="865" rx="6" ry="11" />
              <text x="705" y="740" className="text-[9px] font-bold fill-gray-400 select-none">Andaman & Nicobar</text>
            </g>

            {/* Internal Subcontinent Decorative Guide Lines */}
            <path
              d="M 130,295 C 220,320 380,335 550,455"
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="2"
              strokeDasharray="4 6"
            />
            <path
              d="M 85,465 C 190,470 310,510 425,625"
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="2"
              strokeDasharray="4 6"
            />

            {/* Base Active Scheduled Tracks (DB) */}
            {baseTracks.map((trk, i) => (
              <g key={i}>
                <path
                  d={trk.path}
                  fill="none"
                  stroke="#C8102E"
                  strokeWidth="4"
                  strokeLinecap="round"
                  opacity="0.35"
                />
                <path
                  d={trk.path}
                  fill="none"
                  stroke="#C8102E"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  className="animate-pulse"
                />
              </g>
            ))}

            {/* User Selected Dynamic Connecting Line */}
            {dynamicRoutePath && (
              <g>
                <path
                  d={dynamicRoutePath}
                  fill="none"
                  stroke="#16834A"
                  strokeWidth="6"
                  strokeLinecap="round"
                  opacity="0.8"
                />
                <path
                  d={dynamicRoutePath}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  className="animate-pulse"
                />
              </g>
            )}

            {/* Station Pins */}
            {DESTINATIONS.map((dest) => {
              const isStart = startStation?.station_code === dest.stationCode;
              const isEnd = endStation?.station_code === dest.stationCode;
              const isHovered = hoveredDest?.id === dest.id;

              return (
                <g
                  key={dest.id}
                  onClick={() => handleStationClick(dest)}
                  onMouseEnter={() => setHoveredDest(dest)}
                  onMouseLeave={() => setHoveredDest(null)}
                  className="cursor-pointer group"
                >
                  {/* Outer Marker Halo */}
                  <circle
                    cx={dest.mapCoords.x}
                    cy={dest.mapCoords.y}
                    r={isStart || isEnd ? 14 : isHovered ? 11 : dest.isDbStation ? 9 : 7}
                    fill={
                      isStart
                        ? '#16834A'
                        : isEnd
                        ? '#C8102E'
                        : dest.isDbStation
                        ? '#C8102E'
                        : '#F59E0B'
                    }
                    stroke="#FFFFFF"
                    strokeWidth={isStart || isEnd ? 3.5 : 2}
                    filter={isStart ? 'url(#glow-green)' : 'url(#glow-red)'}
                    className="transition-all duration-200"
                  />

                  {/* Center Dot */}
                  <circle
                    cx={dest.mapCoords.x}
                    cy={dest.mapCoords.y}
                    r={isStart || isEnd ? 4 : 3}
                    fill="#FFFFFF"
                  />

                  {/* Selection Status Badge (START / END) */}
                  {isStart && (
                    <g transform={`translate(${dest.mapCoords.x - 30}, ${dest.mapCoords.y - 28})`}>
                      <rect
                        width="60"
                        height="20"
                        rx="10"
                        fill="#16834A"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.2))"
                      />
                      <text
                        x="30"
                        y="14"
                        textAnchor="middle"
                        className="text-[10px] font-black fill-white select-none"
                      >
                        FROM
                      </text>
                    </g>
                  )}

                  {isEnd && (
                    <g transform={`translate(${dest.mapCoords.x - 25}, ${dest.mapCoords.y - 28})`}>
                      <rect
                        width="50"
                        height="20"
                        rx="10"
                        fill="#C8102E"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.2))"
                      />
                      <text
                        x="25"
                        y="14"
                        textAnchor="middle"
                        className="text-[10px] font-black fill-white select-none"
                      >
                        TO
                      </text>
                    </g>
                  )}

                  {/* City Label Text */}
                  <text
                    x={dest.mapCoords.x + 12}
                    y={dest.mapCoords.y + 4}
                    className={`text-[12px] font-extrabold select-none transition-all duration-150 ${
                      isStart
                        ? 'fill-emerald-800 font-black text-sm'
                        : isEnd
                        ? 'fill-[#C8102E] font-black text-sm'
                        : dest.isDbStation
                        ? 'fill-gray-900 group-hover:fill-[#C8102E]'
                        : 'fill-gray-600 group-hover:fill-gray-900'
                    }`}
                  >
                    {dest.name}
                    <tspan
                      dx="4"
                      className={`text-[10px] font-mono font-bold ${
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

        {/* Footer explanation notice */}
        <div className="mt-4 text-center text-xs text-gray-500 max-w-xl">
          Click any station pin to set your starting station, then click another to set your destination.
          A third click begins a fresh route.
        </div>
      </div>
    </div>
  );
}
