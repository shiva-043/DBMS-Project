'use client';

import React, { useState, useEffect } from 'react';
import type { Station } from '@/types';
import { MapPin, Plus, Trash2, X, AlertCircle } from 'lucide-react';

export default function AdminStationsPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    station_name: '',
    station_code: '',
    city: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStations = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/stations');
      const data = await res.json();
      if (data.stations) setStations(data.stations);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  const handleAddStation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/admin/stations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to add station');
      } else {
        setIsModalOpen(false);
        setFormData({ station_name: '', station_code: '', city: '' });
        fetchStations();
      }
    } catch (err: any) {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this station? Active trains from or to this station will prevent deletion.')) return;
    try {
      const res = await fetch(`/api/admin/stations/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Cannot delete station');
      } else {
        fetchStations();
      }
    } catch (err) {
      alert('Network error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-black text-gray-900">Network Railway Stations</h2>
          <p className="text-xs text-gray-500">Manage junction stations, IR station codes, and geographic cities</p>
        </div>
        <button
          onClick={() => {
            setError('');
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold text-xs rounded-xl shadow transition"
        >
          <Plus className="w-4 h-4" />
          Add Station
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500 text-sm">Loading stations...</div>
      ) : (
        <div className="bg-white rounded-3xl border border-gray-200/90 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-700 uppercase text-[10px] font-bold border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Station ID</th>
                  <th className="py-3 px-4">Station Code</th>
                  <th className="py-3 px-4">Official Station Name</th>
                  <th className="py-3 px-4">City / Region</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {stations.map((s) => (
                  <tr key={s.station_id} className="hover:bg-gray-50/70">
                    <td className="py-3.5 px-4 font-mono text-gray-400">#{s.station_id}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-gray-100 text-[#C8102E] border border-gray-200">
                        {s.station_code}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{s.station_name}</td>
                    <td className="py-3.5 px-4 text-gray-600">{s.city}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(s.station_id)}
                        className="text-gray-400 hover:text-rose-600 p-1 transition"
                        title="Delete station"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-black text-gray-900">Add New Railway Station</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAddStation} className="space-y-4 text-xs">
              <div>
                <label className="block text-gray-500 font-bold mb-1">Station Code (e.g. NDLS)</label>
                <input
                  type="text"
                  required
                  maxLength={10}
                  placeholder="NDLS"
                  value={formData.station_code}
                  onChange={(e) => setFormData({ ...formData, station_code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl uppercase font-mono font-bold focus:ring-2 focus:ring-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-gray-500 font-bold mb-1">Station Name</label>
                <input
                  type="text"
                  required
                  placeholder="New Delhi Railway Station"
                  value={formData.station_name}
                  onChange={(e) => setFormData({ ...formData, station_name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#C8102E]"
                />
              </div>

              <div>
                <label className="block text-gray-500 font-bold mb-1">City</label>
                <input
                  type="text"
                  required
                  placeholder="New Delhi"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#C8102E]"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-[#C8102E] hover:bg-[#A50F27] text-white font-bold rounded-xl shadow transition disabled:opacity-50"
                >
                  {submitting ? 'Adding...' : 'Add Station'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
