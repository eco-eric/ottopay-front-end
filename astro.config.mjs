import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ottopay.pro',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  // The Supabase URL and publishable key (both public) are read in the browser for the Contact form
  // and chat follow-ups, under their existing VITE_ names.
  vite: { envPrefix: ['PUBLIC_', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY'] },
});
