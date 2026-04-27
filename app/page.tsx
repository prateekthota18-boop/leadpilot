"use client";

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Globe, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Plus,
  ArrowRight,
  Search as SearchIcon
} from 'lucide-react';
import Link from 'next/link';
import { DashboardStats, Lead } from '@/lib/types';
import StatusBadge from '@/components/StatusBadge';

/**
 * Dashboard Page
 * 
 * Shows summary statistics and recent lead activity.
 */
export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        // Fetch stats
        const statsRes = await fetch('/api/stats');
        const statsData = await statsRes.json();
        if (statsData.stats) setStats(statsData.stats);

        // Fetch recent leads
        const leadsRes = await fetch('/api/leads?limit=5');
        const leadsData = await leadsRes.json();
        if (leadsData.leads) setRecentLeads(leadsData.leads.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const statCards = [
    { label: 'Total Leads', value: stats?.total || 0, icon: Users, color: 'text-accent' },
    { label: 'No Website', value: stats?.noWebsite || 0, icon: Globe, color: 'text-warning' },
    { label: 'Interested', value: stats?.interested || 0, icon: TrendingUp, color: 'text-success' },
    { label: 'New Leads', value: stats?.new || 0, icon: Clock, color: 'text-blue-400' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted mt-1">Welcome back. Here's what's happening with your clinic leads.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link 
            href="/search"
            className="flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white rounded-xl transition-all shadow-lg shadow-accent/20"
          >
            <Plus size={18} />
            Find New Leads
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="glass-card p-6 h-32 skeleton" />
          ))
        ) : (
          statCards.map((stat, i) => (
            <div key={i} className="glass-card p-6 flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted">{stat.label}</p>
                <h3 className="text-3xl font-bold mt-2">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl bg-surface-hover ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Leads</h2>
            <Link href="/leads" className="text-sm text-accent hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          
          <div className="glass-card overflow-hidden">
            {loading ? (
              <div className="p-4 space-y-4">
                {Array(5).fill(0).map((_, i) => <div key={i} className="h-16 skeleton" />)}
              </div>
            ) : recentLeads.length > 0 ? (
              <div className="divide-y divide-border">
                {recentLeads.map((lead) => (
                  <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-surface-hover transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                        <Users size={20} />
                      </div>
                      <div>
                        <p className="font-medium">{lead.name}</p>
                        <p className="text-xs text-muted truncate max-w-xs">{lead.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <StatusBadge status={lead.status} />
                      <p className="text-xs text-muted whitespace-nowrap">
                        {new Date(lead.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-hover mb-4">
                  <Users className="text-muted" size={32} />
                </div>
                <h3 className="text-lg font-medium">No leads found yet</h3>
                <p className="text-muted mt-2 max-w-sm mx-auto">
                  Start by searching for skincare clinics in a specific location to build your lead database.
                </p>
                <Link 
                  href="/search"
                  className="inline-block mt-6 text-accent font-medium hover:underline"
                >
                  Go to Search
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Quick Search Card */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Quick Find</h2>
          <div className="glass-card p-6 bg-accent/5 border-accent/20">
            <h3 className="font-semibold text-lg">Search a Location</h3>
            <p className="text-sm text-muted mt-2">
              Instantly find clinics without websites in any city or neighborhood.
            </p>
            <div className="mt-6 relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
              <input 
                type="text" 
                placeholder="e.g. Hyderabad"
                className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:border-accent transition-all"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    window.location.href = `/search?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`;
                  }
                }}
              />
            </div>
            <button 
              className="w-full mt-4 py-3 bg-accent text-white rounded-xl font-medium shadow-lg shadow-accent/20 hover:bg-accent-hover transition-all"
              onClick={() => {
                const input = document.querySelector('input') as HTMLInputElement;
                if (input.value) window.location.href = `/search?q=${encodeURIComponent(input.value)}`;
              }}
            >
              Search Clinics
            </button>
          </div>

          <div className="glass-card p-6">
            <h3 className="font-semibold">Tips</h3>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                Target specific neighborhoods for better local results.
              </li>
              <li className="flex gap-2">
                <CheckCircle2 size={16} className="text-success shrink-0 mt-0.5" />
                "No Website" leads are the highest converting for web agencies.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
