'use client';

import React, { useState, useEffect } from 'react';
import type { Train, Station } from '@/types';
import { Train as TrainIcon, Plus, Edit2, Trash2, X, Check, AlertCircle } from 'lucide-react';
import { formatTime12h } from '@/lib/train-utils';

export default function AdminTrainsPage() {
  const [trains, setTrains] = useState<Train[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrain, setEditingTrain] = useState<Train | null>(null);
  const [formData, setFormData] = useState({
    train_number: '',
    train_name: '',
    source_station_id: '',
    destination_station_id: '',
    departure_time: '08:00',
    arrival_time: '14:00',
    total_seats: '100',
    fare: '500',
  });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, sRes] = await Promise.all([
        fetch('/api/admin/trains'),
        fetch('/api/stations'),
      ]);
      const tData = await tRes.json();
      const sData = await sRes.json();

      if (tData.trains) setTrains(tData.trains);
      if (sData.stations) setStations(sData.stations);
    } catch (err: any) {
      setError('Failed to load trains or stations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingTrain(null);
    setFormData({
      train_number: '',
      train_name: '',
      source_station_id: stations[0]?.station_id?.toString() || '',
      destination_station_id: stations[1]?.station_id?.toString() || '',
      departure_time: '08:00',
      arrival_time: '14:00',
      total_seats: '100',
      fare: '500',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: Train) => {
    setEditingTrain(t);
    setFormData({
      train_number: t.train_number,
      train_name: t.train_name,
      source_station_id: t.source_station_id.toString(),
      destination_station_id: t.destination_station_id.toString(),
      departure_time: t.departure_time,
      arrival_time: t.arrival_time,
      total_seats: t.total_seats.toString(),
      fare: t.fare.toString(),
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (formData.source_station_id === formData.destination_station_id) {
      setFormError('Source and destination stations cannot be identical');
      return;
    }

    setSubmitting(true);
    try {
      const url = editingTrain
        ? `/api/admin/trains/${editingTrain.train_id}`
        : '/api/admin/trains';
      const method = editingTrain ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          train_number: formData.train_number,
          train_name: formData.train_name,
          source_station_id: parseInt(formData.source_station_id, 10),
          destination_station_id: parseInt(formData.destination_station_id, 10),
          departure_time: formData.departure_time,
          arrival_time: formData.arrival_time,
          total_seats: parseInt(formData.total_seats, 10),
          fare: parseFloat(formData.fare),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Operation failed');
      } else {
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      setFormError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (trainId: number) => {
    if (!confirm('Are you sure you want to delete this train?')) return;
    try {
      const res = await fetch(`/api/admin/trains/${trainId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to delete train');
      } else {
        fetchData();
      }
    } catch (err) {
      alert('Network error while deleting train');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Scheduled Train Fleet</h2>
          <p className="text-xs text-slate-500">Manage train routes, schedules, capacity, and base fares</p>
        </div>
        <button
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-rail-dark font-bold text-xs rounded-lg shadow transition"
        >
          <Plus className="w-4 h-4" />
          Add New Train
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-500 text-sm">Loading trains...</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[10px] font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Train No. & Name</th>
                  <th className="py-3 px-4">Origin Station</th>
                  <th className="py-3 px-4">Destination Station</th>
                  <th className="py-3 px-4">Timing</th>
                  <th className="py-3 px-4">Capacity</th>
                  <th className="py-3 px-4">Base Fare</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trains.map((t) => (
                  <tr key={t.train_id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{t.train_name}</div>
                      <div className="text-[11px] font-mono text-rail-blue font-bold">
                        #{t.train_number}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">{t.source_station_name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        ({t.source_station_code})
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-800">
                        {t.destination_station_name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        ({t.destination_station_code})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      {formatTime12h(t.departure_time)} → {formatTime12h(t.arrival_time)}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {t.total_seats} seats
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">₹{t.fare}</td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditModal(t)}
                        className="text-slate-500 hover:text-rail-navy p-1 transition"
                        title="Edit train"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t.train_id)}
                        className="text-slate-400 hover:text-rose-600 p-1 transition"
                        title="Delete train"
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

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingTrain ? 'Edit Train' : 'Add New Scheduled Train'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Train Number</label>
                  <input
                    type="text"
                    required
                    value={formData.train_number}
                    onChange={(e) => setFormData({ ...formData, train_number: e.target.value })}
                    placeholder="e.g. 12951"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Train Name</label>
                  <input
                    type="text"
                    required
                    value={formData.train_name}
                    onChange={(e) => setFormData({ ...formData, train_name: e.target.value })}
                    placeholder="e.g. Mumbai Rajdhani"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Origin Station</label>
                  <select
                    value={formData.source_station_id}
                    onChange={(e) => setFormData({ ...formData, source_station_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {stations.map((s) => (
                      <option key={s.station_id} value={s.station_id}>
                        {s.station_name} ({s.station_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Destination Station</label>
                  <select
                    value={formData.destination_station_id}
                    onChange={(e) => setFormData({ ...formData, destination_station_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    {stations.map((s) => (
                      <option key={s.station_id} value={s.station_id}>
                        {s.station_name} ({s.station_code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Departure Time</label>
                  <input
                    type="time"
                    required
                    value={formData.departure_time}
                    onChange={(e) => setFormData({ ...formData, departure_time: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Arrival Time</label>
                  <input
                    type="time"
                    required
                    value={formData.arrival_time}
                    onChange={(e) => setFormData({ ...formData, arrival_time: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Seats Capacity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.total_seats}
                    onChange={(e) => setFormData({ ...formData, total_seats: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fare (₹ INR)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.fare}
                    onChange={(e) => setFormData({ ...formData, fare: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-rail-dark font-bold rounded-lg shadow transition disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingTrain ? 'Update Train' : 'Create Train'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
