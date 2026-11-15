'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  HelpCircle,
  Briefcase,
  Lock,
  Clock,
  ShieldCheck,
  CreditCard,
  QrCode,
  FileText,
  AlertTriangle,
  ChevronDown,
  Train,
  CheckCircle2
} from 'lucide-react';

const FAQS = [
  {
    q: 'How does the 10-minute seat hold guarantee work?',
    a: 'When you initiate a booking and reach checkout, RailReserve temporarily decrements the train’s available seats in a MySQL database transaction. This holds the capacity exclusively for you for 10 minutes. If payment is completed, the booking becomes CONFIRMED. If you abandon the checkout or the timer expires, the hold is released back to general inventory.'
  },
  {
    q: 'Can two passengers book the last remaining seat at the exact same millisecond?',
    a: 'No. The backend uses `SELECT ... FOR UPDATE` row-level database locking during seat availability validation and booking creation. Concurrency transactions are serialised, completely preventing overbooking or race conditions.'
  },
  {
    q: 'What is the maximum number of passengers allowed per booking?',
    a: 'You can book up to 6 passengers per single transaction. Each passenger requires name, age, and gender for the manifest.'
  },
  {
    q: 'How do I check my PNR status or view my digital e-ticket?',
    a: 'Navigate to "PNR Enquiry" from the top navigation or homepage tabs. Enter your unique 10-character alphanumeric PNR to view your full journey details and download a print-ready Electronic Reservation Slip (ERS).'
  },
  {
    q: 'Can I cancel my confirmed booking?',
    a: 'Yes. Logged-in users can open "My Bookings", select any confirmed upcoming trip, and click "Cancel Booking". The system immediately cancels the reservation and restores the seats back to the database.'
  },
  {
    q: 'Are payments processed in real money or test sandbox mode?',
    a: 'RailReserve integrates with Razorpay Test Mode. All card numbers, UPI handles, and net banking gateways operate strictly in simulation/sandbox mode. No real bank accounts or financial instruments are charged.'
  }
];

export default function ServicesPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq((prev) => (prev === index ? null : index));
  };

  return (
    <div className="flex-1 bg-[#F5F6F7] pb-24">
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-gray-950 via-gray-900 to-[#202124] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-rose-300 text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
            <HelpCircle className="w-3.5 h-3.5 text-[#C8102E]" />
            <span>PASSENGER SERVICES & POLICIES</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Railway Services & Passenger Information
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-gray-300 font-normal mt-3 leading-relaxed">
            Everything you need to know about baggage guidelines, seat hold architecture, PNR tracking, and booking cancellation policies.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 space-y-12">
        {/* Core Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Baggage */}
          <div id="baggage" className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm scroll-mt-28">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#C8102E] flex items-center justify-center mb-5">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">Baggage Allowance</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Passengers may carry personal luggage free of charge up to 40 kg per adult traveller. Compact suitcases and rucksacks fit conveniently under berths or in designated overhead luggage racks.
            </p>
            <ul className="text-xs space-y-2 text-gray-700 font-medium border-t border-gray-100 pt-3">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Air-conditioned classes: up to 50 kg
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                No flammable or hazardous goods permitted
              </li>
            </ul>
          </div>

          {/* Concurrency & Seat Locking */}
          <div id="tech" className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm scroll-mt-28">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">Atomic Seat Locking</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Built on ACID database transactions. When checking out, seats are locked row-by-row in MySQL. Prevents phantom bookings even during high-demand festival traffic.
            </p>
            <ul className="text-xs space-y-2 text-gray-700 font-medium border-t border-gray-100 pt-3">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Automatic 10-minute hold expiry
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Idempotent payment webhook events
              </li>
            </ul>
          </div>

          {/* Cancellation */}
          <div id="cancellation" className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-sm scroll-mt-28">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-5">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-gray-900 mb-2">Booking Cancellation</h3>
            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              Change of plans? Confirmed bookings can be cancelled anytime prior to train departure through the &quot;My Bookings&quot; management dashboard with instant inventory release.
            </p>
            <ul className="text-xs space-y-2 text-gray-700 font-medium border-t border-gray-100 pt-3">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Instant seat release back to network
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Updated status reflected on PNR slip
              </li>
            </ul>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div id="faq" className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/90 shadow-sm scroll-mt-28">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#C8102E]">
              QUESTIONS & ANSWERS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight mt-1">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-gray-500 mt-2">
              Everything you need to know about reservations, payments, and system integrity.
            </p>
          </div>

          <div className="max-w-3xl mx-auto divide-y divide-gray-100">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={index} className="py-4">
                  <button
                    type="button"
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between text-left gap-4 font-bold text-sm text-gray-900 hover:text-[#C8102E] transition"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform duration-200 flex-shrink-0 ${
                        isOpen ? 'rotate-180 text-[#C8102E]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-xs text-gray-600 leading-relaxed pr-8">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
