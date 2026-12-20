// ============================================
// TV Tracker - Supabase Configuration
// ============================================
// Replace these with your Supabase project credentials.
// Get them from: Supabase Dashboard > Project Settings > API
//
// Required Supabase table: "shows"
// Columns:
//   id (int8, primary key, default: gen_random_uuid())
//   user_id (uuid, nullable)
//   title (text)
//   description (text)
//   release_date (date)
//   genre (text)
//   language (text)
//   status (text)
//   platform (text)
//   platform_logo (text)
//   poster (text)
//   creators (jsonb)
//   cast_members (jsonb)
//   created_at (timestamptz, default: now())

const SUPABASE_CONFIG = {
  url: 'https://nexzthtgsuwvpmlrgjzp.supabase.co',
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5leHp0aHRnc3V3dnBtbHJnanpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ1MjAxNjQsImV4cCI6MjExMDA5NjE2NH0.h4FRUvWhIOMVXzsNaKrm0TpJH2u3oYBiY3Uib4s-xag'
};

var supabaseClient = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);

// Probe the Supabase host once on page load. If the host cannot be reached
// (for example, the project no longer exists), stop the auth refresh loop,
// drop the stale session token, and let pages fall back to local storage.
var SUPABASE_READY = (function checkSupabaseHost() {
  if (typeof fetch !== 'function' || typeof AbortController !== 'function') {
    return Promise.resolve(true);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  return fetch(SUPABASE_CONFIG.url + '/auth/v1/health', { signal: controller.signal, cache: 'no-store' })
    .then(() => true)
    .catch(() => {
      SUPABASE_CONFIG.reachable = false;
      window.SUPABASE_UNREACHABLE = true;
      try {
        if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.stopAutoRefresh === 'function') {
          supabaseClient.auth.stopAutoRefresh();
        }
        const ref = SUPABASE_CONFIG.url.replace(/^https?:\/\//, '').split('.')[0];
        Object.keys(localStorage).forEach(k => {
          if (k.indexOf('sb-' + ref + '-') === 0) localStorage.removeItem(k);
        });
      } catch (e) {}
      console.warn('Supabase server is unreachable; using local storage only.');
      return false;
    })
    .finally(() => clearTimeout(timer));
})();

// Turn low-level network errors into a clear message for the user.
function supabaseErrorText(error) {
  const msg = (error && error.message) ? error.message : String(error || '');
  if (/failed to fetch|networkerror|load failed|fetch failed|err_name_not_resolved/i.test(msg)) {
    return 'Cannot reach the account server. Check your connection or try again later.';
  }
  return msg || 'Something went wrong. Please try again.';
}
