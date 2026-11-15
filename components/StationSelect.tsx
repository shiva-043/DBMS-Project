'use client';

import React, { useState, useEffect, useRef } from 'react';
import type { Station } from '@/types';
import { MapPin, Check, ChevronDown, X } from 'lucide-react';

interface StationSelectProps {
  label: string;
  placeholder?: string;
  value: Station | null;
  onChange: (station: Station | null) => void;
  stations: Station[];
}

export default function StationSelect({
  label,
  placeholder = 'Select station...',
  value,
  onChange,
  stations,
}: StationSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState(value ? `${value.station_name} (${value.station_code})` : '');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync internal search query when external value changes
  useEffect(() => {
    if (value) {
      setSearch(`${value.station_name} (${value.station_code})`);
    } else {
      setSearch('');
    }
  }, [value]);

  // Filter stations based on search text
  const filteredStations = stations.filter((st) => {
    if (!search || (value && search === `${value.station_name} (${value.station_code})`)) {
      return true;
    }
    const query = search.toLowerCase();
    return (
      st.station_name.toLowerCase().includes(query) ||
      st.station_code.toLowerCase().includes(query) ||
      st.city.toLowerCase().includes(query)
    );
  });

  // Handle outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        if (value) {
          setSearch(`${value.station_name} (${value.station_code})`);
        } else {
          setSearch('');
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [value]);

  const handleSelect = (st: Station) => {
    onChange(st);
    setSearch(`${st.station_name} (${st.station_code})`);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setSearch('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % (filteredStations.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev - 1 + filteredStations.length) % (filteredStations.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredStations[highlightedIndex]) {
        handleSelect(filteredStations[highlightedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative flex-1 min-w-[200px]" ref={containerRef}>
      <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-[#C8102E]" />
        {label}
      </label>
      <div className="relative">
        <input
          type="text"
          className="w-full pl-3.5 pr-14 py-3 bg-white border border-gray-300 rounded-xl text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C8102E] focus:border-transparent transition shadow-sm"
          placeholder={placeholder}
          value={search}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 gap-1">
          {value && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setIsOpen(!isOpen)}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180 text-[#C8102E]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Autocomplete Dropdown */}
      {isOpen && (
        <ul className="absolute z-50 w-full mt-1.5 bg-white border border-gray-200 rounded-xl shadow-2xl max-h-64 overflow-y-auto py-1 text-sm divide-y divide-gray-50">
          {filteredStations.length === 0 ? (
            <li className="px-4 py-3 text-xs text-gray-500 text-center">
              No station found matching &quot;{search}&quot;
            </li>
          ) : (
            filteredStations.map((st, idx) => {
              const isSelected = value?.station_id === st.station_id;
              const isHighlighted = idx === highlightedIndex;
              return (
                <li
                  key={st.station_id}
                  onClick={() => handleSelect(st)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`px-3.5 py-2.5 cursor-pointer flex items-center justify-between transition ${
                    isHighlighted ? 'bg-rose-50 text-gray-900' : 'text-gray-700'
                  } ${isSelected ? 'font-bold bg-rose-50/80 text-[#C8102E]' : ''}`}
                >
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-gray-900">
                      {st.station_name}
                    </span>
                    <span className="text-xs text-gray-500">
                      {st.city}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-gray-100 text-gray-700 border border-gray-200">
                      {st.station_code}
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-[#C8102E]" />}
                  </div>
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
}
