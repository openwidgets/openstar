-- Batch 2: app-level authorization and audit trail.
-- Apply in Supabase SQL editor or through Supabase migrations.
-- SAP remains authoritative for SAP business permissions; this schema is an app-side gate.

create type public.workspace_role as enum ('admin', 'analyst', 'operator', 'viewer');

create table public.workspace_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.workspace_role not null default 'viewer',
  sap_user_id text,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_audit (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  resource_type text,
  resource_id text,
  outcome text not null check (outcome in ('allowed','denied','error')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.workspace_members enable row level security;
alter table public.workspace_audit enable row level security;

-- A signed-in user can read their own membership only.
create policy "members read own membership"
on public.workspace_members for select to authenticated
using (user_id = auth.uid());

-- Audit rows are not directly readable/writable by ordinary clients.
-- Write audit events through a trusted server route using the service role.
revoke all on public.workspace_audit from anon, authenticated;
revoke insert, update, delete on public.workspace_members from anon, authenticated;

-- Membership provisioning is administrator-managed. Do not allow self-promotion.
-- Create the first admin manually in the Supabase SQL editor after sign-in:
-- insert into public.workspace_members(user_id, role) values ('AUTH-USER-UUID', 'admin');

create or replace function public.current_workspace_role()
returns public.workspace_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.workspace_members
  where user_id = auth.uid() and enabled = true
$$;

revoke all on function public.current_workspace_role() from public;
grant execute on function public.current_workspace_role() to authenticated;
