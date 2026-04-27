/**
 * API Route: /api/leads/export
 * 
 * GET - Export all leads as a CSV file download
 */

import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import type { Lead } from '@/lib/types';

export async function GET() {
  try {
    // Fetch all leads ordered by creation date
    const { data: leads, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch leads for export' },
        { status: 500 }
      );
    }

    if (!leads || leads.length === 0) {
      return NextResponse.json(
        { error: 'No leads to export' },
        { status: 404 }
      );
    }

    // Build CSV content
    const headers = [
      'Name',
      'Address',
      'Phone',
      'Website',
      'Status',
      'Notes',
      'Rating',
      'Reviews',
      'Search Query',
      'Created At',
    ];

    const csvRows = [headers.join(',')];

    for (const lead of leads as Lead[]) {
      const row = [
        escapeCsvField(lead.name),
        escapeCsvField(lead.address),
        escapeCsvField(lead.phone || ''),
        escapeCsvField(lead.website || ''),
        escapeCsvField(lead.status),
        escapeCsvField(lead.notes),
        lead.rating?.toString() || '',
        lead.reviews_count?.toString() || '',
        escapeCsvField(lead.search_query),
        new Date(lead.created_at).toLocaleDateString(),
      ];
      csvRows.push(row.join(','));
    }

    const csvContent = csvRows.join('\n');

    // Return as downloadable CSV file
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="clinic-leads-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    console.error('[Export] Error:', error);
    return NextResponse.json(
      { error: 'Failed to export leads' },
      { status: 500 }
    );
  }
}

/**
 * Escape a field for CSV output
 * Wraps in quotes if it contains commas, quotes, or newlines
 */
function escapeCsvField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
