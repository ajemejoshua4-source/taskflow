import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export let supabase = null;
export let supabaseConfigError = '';

if (!supabaseUrl || !supabasePublishableKey) {
  supabaseConfigError = 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to configure TaskFlow.';
} else {
  try {
    const url = new URL(supabaseUrl);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported URL protocol.');
    if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) {
      throw new Error('Supabase URLs must use HTTPS.');
    }
    supabase = createClient(supabaseUrl, supabasePublishableKey);
  } catch {
    supabaseConfigError = 'VITE_SUPABASE_URL must be a valid HTTPS Supabase project URL.';
  }
}