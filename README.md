# CAMPUS CONNECT — Central Data Management Portal

Administrative portal built to manage student, academic, sports, skills, transportation, hostel, placement, announcement, and staff data through the **same Supabase PostgreSQL backend** used by the student-facing application (`https://campus-connect-1-ivory.vercel.app/`).

## Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting provider / Vercel project settings):

- `SUPABASE_URL` — Existing CAMPUS CONNECT Supabase project URL
- `SUPABASE_ANON_KEY` — Project anon/public key
- `SUPABASE_SERVICE_ROLE_KEY` — Server-side service role key (**never** expose to frontend or prefix with `VITE_`)
- `VITE_GOOGLE_MAPS_API_KEY` — Optional map provider key for route stop maps (live GPS displays only when connected to real hardware/driver GPS feeds)
- `STUDENT_PORTAL_URL` — Base URL of the student application

## Database Setup & Migrations

Two non-destructive SQL migrations are included under `supabase/migrations/`:

1. `001_campus_connect_schema.sql` — Relational tables (`profiles`, `departments`, `courses`, `academic_years`, `semesters`, `sections`, `subjects`, `timetables`, `staff`, `students`, `student_documents`, `attendance`, `examinations`, `examination_marks`, `sports`, `teams`, `sports_registrations`, `tournaments`, `skills`, `skill_courses`, `student_skill_records`, `drivers`, `buses`, `bus_routes`, `bus_stops`, `transport_registrations`, `hostels`, `hostel_rooms`, `hostel_allocations`, `hostel_complaints`, `hostel_leave_requests`, `hostel_visitors`, `hostel_menus`, `companies`, `internships`, `placement_records`, `announcements`, `audit_logs`, `notifications`) using `CREATE TABLE IF NOT EXISTS`.
2. `002_rls_and_triggers.sql` — Row Level Security policies for all 9 administrative/staff roles plus strict student privacy isolation and append-only `audit_logs` triggers.

Review existing table names and column definitions in your CAMPUS CONNECT Supabase project before executing the SQL migrations. You can also preview, copy, or download both migrations directly from **Settings** inside the portal.

## First Administrator Provisioning

Public administrator registration is disabled. To provision the first Super Administrator:

1. Create the user inside **Supabase Dashboard → Authentication → Users**.
2. Insert the corresponding profile row in `public.profiles` with `role = 'super_admin'` and `is_active = true`.
3. Sign in through the portal login screen.

## Local Development & Deployment

- Install dependencies: `npm install`
- Start dev server (Express + Vite): `npm run dev`
- Build production bundle: `npm run build`
- Start production server: `npm run start`
