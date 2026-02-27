import { SupabaseClient } from '@supabase/supabase-js';
export declare class SupabaseService {
    private supabase;
    constructor();
    get client(): SupabaseClient<any, "public", "public", any, any>;
}
