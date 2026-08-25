# DayMark Journal — Vercel + Supabase + Email Auth

This package keeps the DayMark journal UI and journal flow intact while using Supabase for authentication and PostgreSQL.

## Included
- Existing calendar, mood, journal editor, overview and search UI preserved.
- Email/password registration and login.
- Forgot-password flow.
- Per-user journal data protected by Supabase Row Level Security.
- One journal entry per user per date.
- Vercel-ready Vite build.
- PWA manifest/service-worker setup for Android app-like installation.
- Google OAuth is intentionally not included.

## 1. Supabase database
Run `supabase/schema.sql` once in Supabase SQL Editor.

## 2. Supabase Email auth
In Supabase Dashboard → Authentication → Providers → Email, enable Email.

## 3. Redirect URLs
After Vercel deployment, set Supabase Authentication → URL Configuration:
- Site URL: your production Vercel URL
- Redirect URLs: your production URL (and any preview URLs you intentionally use)

The redirect URL must be allowed by Supabase Auth.

## 4. Vercel environment variables
Set these in Vercel:
- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` = your Supabase Publishable key

Do not add a Supabase secret/service-role key to frontend environment variables.

## 5. Build
The root `vercel.json` contains the Vite build/output configuration.

## 6. Android
After deployment, open the Vercel URL in Chrome and use **Install app** / **Add to Home screen** when offered.
