"use client";

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Search as SearchIcon, 
  MapPin, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  Globe, 
  Phone,
  ArrowRight,
  Filter
} from 'lucide-react';
import { Lead } from '@/lib/types';
import StatusBadge from '@/components/StatusBadge';

/**
 * Search Clinics Page
 * 
 * Allows users to search for clinics in a location.
 * Uses the /api/search route to fetch data from SerpAPI.
 */
export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [location, setLocation] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<{ total: number; saved: number } | null>(null);
  const [filterNoWebsite, setFilterNoWebsite] = useState(true);

  // Auto-search if query param exists
  useEffect(() => {
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, []);

  const handleSearch = async (searchLocation: string) => {
    const query = searchLocation || location;
    if (!query) return;

    setLoading(true);
    setError(null);
    setStats(null);
    
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch clinics');
      }

      setResults(data.leads || []);
      
      // Parse message for stats if possible
      const savedMatch = data.message.match(/Saved (\d+) new leads/);
      const totalMatch = data.message.match(/Found (\d+) clinics/);
      
      setStats({
        total: totalMatch ? parseInt(totalMatch[1]) : (data.leads?.length || 0),
        saved: savedMatch ? parseInt(savedMatch[1]) : (data.leads?.length || 0)
      });

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredResults = filterNoWebsite 
    ? results.filter(r => !r.website) 
    : results;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Find Clinics</h1>
        <p className="text-muted mt-1">Search for skincare clinics in any location to find new prospects.</p>
      </div>

      {/* Search Bar Section */}
      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
            <input 
              type="text" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(location)}
              placeholder="Enter location (e.g. Hyderabad, Bandra, Manhattan)"
              className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-xl focus:outline-none focus:border-accent transition-all"
            />
          </div>
          <button 
            onClick={() => handleSearch(location)}
            disabled={loading || !location}
            className="flex items-center justify-center gap-2 px-8 py-3 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all shadow-lg shadow-accent/20"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <SearchIcon size={20} />}
            {loading ? 'Searching...' : 'Find Clinics'}
          </button>
        </div>

        <div className="mt-4 flex items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input 
              type="checkbox" 
              checked={filterNoWebsite}
              onChange={(e) => setFilterNoWebsite(e.target.checked)}
              className="w-4 h-4 rounded border-border bg-surface text-accent focus:ring-accent"
            />
            <span className="text-sm font-medium text-muted group-hover:text-foreground transition-colors">
              Only show "No Website" leads
            </span>
          </label>
        </div>
      </div>

      {/* Status & Messages */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-danger/10 border border-danger/20 rounded-xl text-danger">
          <AlertCircle size={20} />
          <p>{error}</p>
        </div>
      )}

      {stats && (
        <div className="flex items-center gap-3 p-4 bg-success/10 border border-success/20 rounded-xl text-success animate-slide-in">
          <CheckCircle2 size={20} />
          <p>
            Found {stats.total} clinics. {stats.saved} new leads added to your dashboard.
          </p>
        </div>
      )}

      {/* Results Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {loading ? 'Fetching Results...' : results.length > 0 ? `Results (${filteredResults.length})` : ''}
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="h-40 glass-card skeleton" />
            ))}
          </div>
        ) : filteredResults.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResults.map((lead, i) => (
              <div key={lead.id || i} className="glass-card p-6 flex flex-col justify-between hover:border-accent/40 transition-colors group">
                <div>
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-bold text-lg line-clamp-1 group-hover:text-accent transition-colors">
                      {lead.name}
                    </h3>
                    <StatusBadge status="New" />
                  </div>
                  <p className="text-sm text-muted mt-2 line-clamp-2 min-h-[2.5rem]">
                    {lead.address}
                  </p>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone size={14} className="text-muted" />
                      <span>{lead.phone || 'No phone available'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Globe size={14} className="text-muted" />
                      {lead.website ? (
                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline truncate">
                          {lead.website.replace(/^https?:\/\/(www\.)?/, '')}
                        </a>
                      ) : (
                        <span className="text-warning">No website detected</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {lead.rating && (
                      <>
                        <span className="text-warning font-bold">{lead.rating}</span>
                        <span className="text-muted text-xs">({lead.reviews_count} reviews)</span>
                      </>
                    )}
                  </div>
                  <Link 
                    href="/leads"
                    className="text-xs font-medium text-accent hover:underline flex items-center gap-1"
                  >
                    View in Leads <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : !loading && location && results.length === 0 && !error && (
          <div className="text-center py-20 glass-card">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-surface-hover mb-4">
              <SearchIcon className="text-muted" size={32} />
            </div>
            <h3 className="text-lg font-medium">No results to show</h3>
            <p className="text-muted mt-2">Enter a location above to start finding leads.</p>
          </div>
        )}
      </div>
    </div>
  );
}
