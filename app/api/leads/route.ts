/**
 * API Route: /api/leads
 * 
 * GET  - Fetch all leads with optional filtering
 * POST - (not used here, leads are created via /api/search)
 */

import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Optional query params for filtering
    const status = searchParams.get('status');
    const noWebsite = searchParams.get('noWebsite');
    const search = searchParams.get('search');

    // Start building the query
    let query = supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    // Filter by status if provided
    if (status && status !== 'All') {
      query = query.eq('status', status);
    }

    // Filter leads without websites
    if (noWebsite === 'true') {
      query = query.or('website.is.null,website.eq.');
    }

    // Search by name or address
    if (search) {
      query = query.or(
        `name.ilike.%${search}%,address.ilike.%${search}%`
      );
    }

    const { data: leads, error } = await query;

    if (error) {
      console.error('[Leads] Fetch error:', error.message);
      return NextResponse.json(
        { error: 'Failed to fetch leads', details: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ leads: leads || [] });
  } catch (error) {
    console.error('[Leads] Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    );
  }
}
