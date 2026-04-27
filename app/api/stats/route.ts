/**
 * API Route: /api/stats
 * 
 * GET - Returns dashboard statistics (counts by status)
 */

import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { DashboardStats, Lead } from '@/lib/types';

export async function GET() {
  try {
    // Fetch all leads to compute stats
    const { data: leads, error } = await supabase
      .from('leads')
      .select('status, website');

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch stats' },
        { status: 500 }
      );
    }

    const allLeads = (leads || []) as Pick<Lead, 'status' | 'website'>[];

    // Compute counts
    const stats: DashboardStats = {
      total: allLeads.length,
      new: allLeads.filter(l => l.status === 'New').length,
      contacted: allLeads.filter(l => l.status === 'Contacted').length,
      interested: allLeads.filter(l => l.status === 'Interested').length,
      notInterested: allLeads.filter(l => l.status === 'Not Interested').length,
      closed: allLeads.filter(l => l.status === 'Closed').length,
      noResponse: allLeads.filter(l => l.status === 'No Response').length,
      noWebsite: allLeads.filter(l => !l.website).length,
    };

    return NextResponse.json({ stats });
  } catch (error) {
    console.error('[Stats] Error:', error);
    return NextResponse.json(
      { error: 'Failed to compute stats' },
      { status: 500 }
    );
  }
}
