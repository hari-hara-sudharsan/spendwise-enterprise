'use client';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Receipt, Users, TrendingUp, Clock } from 'lucide-react';

export default function Home() {
  const [destination, setDestination] =
    useState('/auth');

  useEffect(() => {
    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setDestination('/dashboard');
      }
    }

    checkSession();
  }, []);
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b px-8 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center">
              <Receipt className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">SpendWise</h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => (window.location.href = destination)}
              className="px-4 py-2 text-gray-600 hover:text-gray-900"
            >
              Login
            </button>
            <button
              onClick={() => (window.location.href = destination)}
              className="bg-blue-600 text-white px-5 py-2 rounded-xl font-medium hover:bg-blue-700 transition"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Stop wasting time on expense reports
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Smart receipt scanning • Automatic policy checks • Fast approvals • Real-time dashboard
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
          {[
            { icon: Clock, label: "Time Saved", value: "15+ hrs/month" },
            { icon: TrendingUp, label: "Cost Reduction", value: "8-12%" },
            { icon: Users, label: "Teams Using", value: "50+" },
            { icon: Receipt, label: "Receipts Processed", value: "1,200+" },
          ].map((stat, i) => (
            <div key={i} className="card text-center">
              <stat.icon className="w-10 h-10 mx-auto mb-4 text-blue-600" />
              <p className="text-3xl font-semibold text-gray-900">{stat.value}</p>
              <p className="text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={() => (window.location.href = destination)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-10 py-4 rounded-2xl font-semibold transition shadow-lg"
          >
            Launch Demo →
          </button>
        </div>
      </main>
    </div>
  );
}