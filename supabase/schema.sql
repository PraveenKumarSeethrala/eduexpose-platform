-- ==========================================================
-- EDUEXPOSE PLATFORM — SUPABASE SCHEMA
-- Run this once in Supabase SQL Editor (Project → SQL Editor → New query).
-- Safe to re-run: every statement is guarded with IF NOT EXISTS / OR REPLACE.
-- ==========================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------
do $$ begin
  create type lead_status as enum (
    'new', 'hot', 'warm', 'cold', 'interested',
    'follow_up', 'not_interested', 'call_later', 'enrolled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type activity_type as enum (
    'created', 'status_changed', 'note_added', 'note_updated',
    'note_deleted', 'edited', 'email_sent', 'call_logged',
    'voice_agent_call', 'assigned'
  );
exception when duplicate_object then null; end $$;

-- ----------------------------------------------------------
-- TABLE: admins
-- Mirrors Clerk users who are allowed into /admin. The real
-- gate is ADMIN_EMAILS + Clerk session (see lib/auth/isAdmin.ts);
-- this table is for audit trail + per-admin lead assignment.
-- ----------------------------------------------------------
create table if not exists admins (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text unique not null,
  email text unique not null,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

-- ----------------------------------------------------------
-- TABLE: leads
-- ----------------------------------------------------------
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text unique not null, -- human-readable, e.g. EDX-20260806-A3F9

  -- form fields
  full_name text not null,
  mobile_number text not null,
  email text not null,
  college_name text not null,
  branch text not null,
  current_year text not null,
  interested_domain text not null,
  preferred_language text not null,
  career_goal text,
  preferred_contact_time text,
  message text,
  consent_given boolean not null default false,

  -- capture context (populated server-side, never trusted from client)
  ip_address text,
  user_agent text,
  device_type text,
  referral_source text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  landing_page text,

  -- pipeline
  status lead_status not null default 'new',
  assigned_admin_id uuid references admins(id) on delete set null,

  -- automation
  webhook_delivered boolean not null default false,
  confirmation_email_sent boolean not null default false,
  voice_agent_call_status text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_leads_status on leads(status);
create index if not exists idx_leads_created_at on leads(created_at desc);
create index if not exists idx_leads_email on leads(email);
create index if not exists idx_leads_mobile on leads(mobile_number);
create index if not exists idx_leads_domain on leads(interested_domain);
create index if not exists idx_leads_assigned on leads(assigned_admin_id);

-- ----------------------------------------------------------
-- TABLE: lead_notes
-- ----------------------------------------------------------
create table if not exists lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  admin_id uuid references admins(id) on delete set null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_lead_notes_lead on lead_notes(lead_id);

-- ----------------------------------------------------------
-- TABLE: lead_activity
-- Append-only audit trail. Every status change, note, edit,
-- and future voice-agent call gets logged here.
-- ----------------------------------------------------------
create table if not exists lead_activity (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references leads(id) on delete cascade,
  admin_id uuid references admins(id) on delete set null,
  activity_type activity_type not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_activity_lead on lead_activity(lead_id);
create index if not exists idx_lead_activity_created on lead_activity(created_at desc);

-- ----------------------------------------------------------
-- TABLE: webhook_logs
-- Every outbound webhook attempt (n8n today, voice-agent
-- trigger later) is logged here for debugging + replay.
-- ----------------------------------------------------------
create table if not exists webhook_logs (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) on delete set null,
  endpoint text not null,
  payload jsonb not null,
  response_status int,
  response_body text,
  success boolean not null default false,
  attempt_number int not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_webhook_logs_lead on webhook_logs(lead_id);

-- ----------------------------------------------------------
-- TABLE: analytics_events
-- Lightweight funnel tracking (page views, form starts,
-- form submits) — enough to power the admin charts without
-- a third-party analytics tool.
-- ----------------------------------------------------------
create table if not exists analytics_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null, -- 'page_view' | 'form_start' | 'form_submit' | 'form_error'
  page_path text,
  session_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_event_name on analytics_events(event_name);
create index if not exists idx_analytics_created on analytics_events(created_at desc);

-- ----------------------------------------------------------
-- updated_at trigger helper
-- ----------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_leads_updated_at on leads;
create trigger trg_leads_updated_at
  before update on leads
  for each row execute function set_updated_at();

drop trigger if exists trg_lead_notes_updated_at on lead_notes;
create trigger trg_lead_notes_updated_at
  before update on lead_notes
  for each row execute function set_updated_at();

-- ----------------------------------------------------------
-- Auto-log activity on status change
-- ----------------------------------------------------------
create or replace function log_lead_status_change()
returns trigger as $$
begin
  if (tg_op = 'UPDATE' and old.status is distinct from new.status) then
    insert into lead_activity (lead_id, activity_type, details)
    values (
      new.id,
      'status_changed',
      jsonb_build_object('from', old.status, 'to', new.status)
    );
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_log_status_change on leads;
create trigger trg_log_status_change
  after update on leads
  for each row execute function log_lead_status_change();

-- ==========================================================
-- ROW LEVEL SECURITY
-- The app talks to Supabase two ways:
--   1. Public lead-submission API route -> uses the SERVICE
--      ROLE key server-side (bypasses RLS by design, since
--      it's the trusted backend, never exposed to the browser).
--   2. Admin dashboard -> also goes through Next.js API routes
--      using the service role key, gated by Clerk + isAdmin().
-- No table here is queried directly from the browser with the
-- anon key, so RLS below is a deliberate belt-and-suspenders
-- deny-all: even if a key ever leaked or a client-side query
-- was added by mistake, nothing is readable or writable.
-- ==========================================================

alter table admins enable row level security;
alter table leads enable row level security;
alter table lead_notes enable row level security;
alter table lead_activity enable row level security;
alter table webhook_logs enable row level security;
alter table analytics_events enable row level security;

-- No policies are created, which means: zero access via the
-- anon/public key. Only the service_role key (server-only,
-- bypasses RLS entirely) can read or write. This is intentional.

-- ==========================================================
-- SEED: add yourself as the first admin.
-- Get your Clerk user id from the Clerk dashboard (Users tab)
-- after your first sign-in, then run:
--
-- insert into admins (clerk_user_id, email, full_name, role)
-- values ('user_XXXXXXXXXXXX', 'you@example.com', 'Your Name', 'super_admin');
-- ==========================================================
