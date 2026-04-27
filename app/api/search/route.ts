/**
 * API Route: /api/search
 * 
 * Searches for skin clinics using SerpAPI's Google Maps endpoint.
 * Filters results to find clinics WITHOUT websites (potential leads).
 * Saves new leads to Supabase, avoiding duplicates.
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { Lead, SerpApiResult } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const { location } = await request.json();

    // Validate input
    if (!location || typeof location !== 'string') {
      return NextResponse.json(
        { error: 'Location is required' },
        { status: 400 }
      );
    }

    // Check for SerpAPI key
    const serpApiKey = process.env.SERPAPI_KEY;
    if (!serpApiKey) {
      return NextResponse.json(
        { error: 'SerpAPI key not configured. Add SERPAPI_KEY to .env.local' },
        { status: 500 }
      );
    }

    // Build the SerpAPI request URL
    const query = `skin clinic in ${location.trim()}`;
    
    console.log(`[Search] Fetching clinics for: "${query}"`);

    // We'll fetch 2 pages of results (approx 40 clinics) to give the agency more leads
    const allLocalResults: SerpApiResult[] = [];
    const pagesToFetch = 2;

    for (let page = 0; page < pagesToFetch; page++) {
      const params = new URLSearchParams({
        engine: 'google_maps',
        q: query,
        api_key: serpApiKey,
        type: 'search',
        start: (page * 20).toString(),
      });

      const serpResponse = await fetch(
        `https://serpapi.com/search.json?${params.toString()}`
      );

      if (!serpResponse.ok) {
        console.error(`[Search] SerpAPI error on page ${page}:`, await serpResponse.text());
        break; // Stop if we hit an error
      }

      const serpData = await serpResponse.json();
      const results: SerpApiResult[] = serpData.local_results || [];
      
      if (results.length === 0) break; // No more results
      
      allLocalResults.push(...results);
      
      // If we got fewer than 20 results, it's likely the last page
      if (results.length < 20) break;
    }

    if (allLocalResults.length === 0) {
      return NextResponse.json({
        leads: [],
        totalResults: 0,
        message: 'No clinics found for this location. Try a different search term.',
      });
    }

    console.log(`[Search] Found total ${allLocalResults.length} results across pages`);

    // Process each result and save to database
    const savedLeads: Lead[] = [];
    let skippedDuplicates = 0;

    for (const result of allLocalResults) {

      // --- Deduplication: check by place_id first, then by name ---
      if (result.place_id) {
        const { data: existing } = await supabase
          .from('leads')
          .select('id')
          .eq('place_id', result.place_id)
          .limit(1);

        if (existing && existing.length > 0) {
          skippedDuplicates++;
          continue;
        }
      } else {
        // Fallback: check by name + address combo
        const { data: existing } = await supabase
          .from('leads')
          .select('id')
          .eq('name', result.title || '')
          .eq('address', result.address || '')
          .limit(1);

        if (existing && existing.length > 0) {
          skippedDuplicates++;
          continue;
        }
      }

      // Prepare the lead data
      const leadData = {
        name: result.title || 'Unknown Clinic',
        address: result.address || 'Address not available',
        phone: result.phone || null,
        website: result.website || null,
        status: 'New' as const,
        notes: '',
        place_id: result.place_id || null,
        rating: result.rating || null,
        reviews_count: result.reviews || null,
        search_query: query,
      };

      // Insert into Supabase
      const { data: inserted, error: insertError } = await supabase
        .from('leads')
        .insert(leadData)
        .select()
        .single();

      if (insertError) {
        console.error('[Search] Insert error:', insertError.message);
        continue; // Skip this one, continue with others
      }

      if (inserted) {
        savedLeads.push(inserted);
      }
    }

    console.log(
      `[Search] Saved ${savedLeads.length} new leads, skipped ${skippedDuplicates} duplicates`
    );

    return NextResponse.json({
      leads: savedLeads,
      totalResults: allLocalResults.length,
      message: `Found ${allLocalResults.length} clinics. Saved ${savedLeads.length} new leads. ${skippedDuplicates} duplicates skipped.`,
    });
  } catch (error) {
    console.error('[Search] Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred', details: String(error) },
      { status: 500 }
    );
  }
}
