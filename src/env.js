// All environment variables of the site, in one list (SvelteKit 3: src/env.js).
// Values live only in the cloud environment and in Vercel, never in the repository (spec 4.6, 15).
// public: true — may reach the browser; everything else is server-only ($app/env/private).
// Every variable is optional for now: keys are added stage by stage, and code must cope with a missing one.
import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value) => (value === '' ? undefined : value);

export const variables = defineEnvVars({
  PUBLIC_SITE_URL: { public: true, schema: optional, description: 'Site address, e.g. https://example.kg' },
  PUBLIC_SUPABASE_URL: { public: true, schema: optional, description: 'Supabase project URL' },
  PUBLIC_SUPABASE_PUBLISHABLE_KEY: { public: true, schema: optional, description: 'Supabase publishable key (sb_publishable_…)' },
  SUPABASE_SECRET_KEY: { schema: optional, description: 'Supabase secret key (sb_secret_…), server only' },
  ANTHROPIC_API_KEY: { schema: optional, description: 'Claude API key, server only' },
  SPEECH_API_KEY: { schema: optional, description: 'Speech recognition service key, server only' },
  CRON_SECRET: { schema: optional, description: 'Secret that Vercel Cron sends to /api/cron/cleanup' },
  DAILY_API_KEY: { schema: optional, description: 'Daily video key, server only' },
  WHEREBY_API_KEY: { schema: optional, description: 'Whereby video key, server only' },
  VERCEL_ENV: { schema: optional, description: 'Set by Vercel itself: production, preview or development' },
  RESEND_API_KEY: { schema: optional, description: 'Resend e-mail key, server only' },
  MAIL_FROM: { schema: optional, description: 'Sender address of letters, e.g. no-reply@example.kg (Resend)' }
});
