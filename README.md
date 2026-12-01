# Gulf Teaching Jobs

A private, mobile-first Progressive Web App for tracking verified teaching vacancies in the UAE and Saudi Arabia.

## Current features
- Private email/password sign-in (no sign-up screen)
- UAE and Saudi Arabia country filter
- Search by role, school, city or subject
- Verified job listing dashboard
- Job detail view and official application link
- Save jobs
- Application status tracker
- Manual admin entry for verified jobs
- Installable PWA manifest for Android

## Important: real job feed
This starter does **not** automatically receive results from the existing weekly ChatGPT monitoring automation. A separate, secure data handoff is required. Until that is connected, the app shows an empty state rather than presenting sample vacancies as real. Demo cards only appear when the app is run without Supabase configuration and are clearly marked as samples in the code.

## Setup
1. Create a Supabase project.
2. In Supabase Authentication settings, turn off public sign-ups.
3. Create your own user in Authentication > Users and save the user UUID.
4. Open SQL Editor and run `supabase/schema.sql`.
5. In the SQL, replace `YOUR_AUTH_USER_UUID` with your user UUID, then run the SQL.
6. Copy `.env.example` to `.env` and enter your Supabase Project URL and anon/public key.
7. Install dependencies with `npm install`.
8. Run locally with `npm run dev`.
9. Deploy the project to Netlify. Add the two environment variables in Netlify site settings and redeploy.

Never use the Supabase service-role key in the frontend.

## Deploy to Netlify
- Build command: `npm run build`
- Publish directory: `dist`
- Add environment variables:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`

## Install on Redmi 15C
After deployment, open the site in Chrome on the phone, open the three-dot menu, then choose **Install app** or **Add to Home screen**.

## Automation integration (next phase)
The monitoring automation currently runs separately. To populate this app automatically, build a secure ingestion endpoint or scheduled importer that receives structured job records, verifies their official source URL and deduplicates by source/job identity before inserting them into `jobs`. Do not expose service-role credentials in the browser. The automation itself must be explicitly connected to this pipeline; it is not connected merely because both use the same project name.
