-- Minimal schema proposal for Fasheek Magazine subscribers.
-- Access is keyed by Stripe customer ID (no email sign-in / auth.users coupling).
-- Run this in the Supabase SQL Editor once a project is created.

create table if not exists public.subscribers (
  stripe_customer_id text primary key,
  stripe_subscription_id text unique,
  email text not null,
  name text not null,
  plan text not null check (plan in ('month', 'year')),
  status text not null,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists subscribers_status_idx
  on public.subscribers (status);

alter table public.subscribers enable row level security;

-- No anon/authenticated policies: only the server-only service role key
-- reads and writes subscriber records from Next.js API routes and webhooks.
