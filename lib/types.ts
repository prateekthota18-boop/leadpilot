/**
 * Type Definitions for the Clinic Lead Finder app
 * 
 * Defines the shape of our database tables and
 * the types used throughout the application.
 */

// ---- Lead Status Options ----
export type LeadStatus = 
  | 'New' 
  | 'Contacted' 
  | 'Interested' 
  | 'Not Interested' 
  | 'Closed'
  | 'No Response';

// ---- Lead (a single clinic lead) ----
export interface Lead {
  id: string;
  name: string;
  address: string;
  phone: string | null;
  website: string | null;
  status: LeadStatus;
  notes: string;
  place_id: string | null;        // Google Places ID for deduplication
  rating: number | null;
  reviews_count: number | null;
  search_query: string;           // The query that found this lead
  created_at: string;
  updated_at: string;
}

// ---- What we get back from SerpAPI ----
export interface SerpApiResult {
  position: number;
  title: string;
  place_id?: string;
  address?: string;
  phone?: string;
  website?: string;
  rating?: number;
  reviews?: number;
  type?: string;
  thumbnail?: string;
}

// ---- Database type for Supabase generics ----
export interface Database {
  public: {
    Tables: {
      leads: {
        Row: Lead;
        Insert: Omit<Lead, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Lead, 'id' | 'created_at'>>;
      };
    };
  };
}

// ---- Dashboard Stats ----
export interface DashboardStats {
  total: number;
  new: number;
  contacted: number;
  interested: number;
  notInterested: number;
  closed: number;
  noResponse: number;
  noWebsite: number;
}

// ---- API response shapes ----
export interface SearchResponse {
  leads: Lead[];
  totalResults: number;
  message: string;
}

export interface ApiError {
  error: string;
  details?: string;
}
