/**
 * Supabase Client Configuration
 * 
 * Creates a singleton Supabase client using environment variables.
 * This client is used throughout the app to interact with the database.
 */

import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// These are safe to expose in the browser (Row Level Security protects data)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Create and export the Supabase client
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
