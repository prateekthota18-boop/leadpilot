-- ============================================
-- Clinic Lead Finder - Supabase Database Schema
-- ============================================

-- Create the leads table
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    address TEXT,
    phone TEXT,
    website TEXT,
    status TEXT NOT NULL DEFAULT 'New',
    notes TEXT DEFAULT '',
    place_id TEXT UNIQUE,
    rating DECIMAL,
    reviews_count INTEGER,
    search_query TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for common searches
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_name ON public.leads(name);

-- Row Level Security (RLS) - Basic setup for personal use
-- You can tighten this for multi-user apps
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access for development" ON public.leads
    FOR ALL USING (true) WITH CHECK (true);
