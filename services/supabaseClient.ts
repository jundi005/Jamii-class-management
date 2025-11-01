import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const createSupabaseClient = (
    url: string | null = null,
    anonKey: string | null = null
): SupabaseClient | null => {
    const supabaseUrl = url || localStorage.getItem('supabaseUrl');
    const supabaseAnonKey = anonKey || localStorage.getItem('supabaseAnonKey');

    if (supabaseUrl && supabaseAnonKey) {
        return createClient(supabaseUrl, supabaseAnonKey);
    }
    
    return null;
};
