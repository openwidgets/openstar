-- Batch 4: admin-managed integration and AI gateway configuration metadata.
-- Store non-secret settings here. Credentials belong in a secret manager; persist only a reference.
create table public.admin_integrations (
  id uuid primary key default gen_random_uuid(),
  integration_key text not null unique,
  category text not null check (category in ('sap', 'ai_gateway', 'other')),
  display_name text not null,
  enabled boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  secret_ref text,
  connection_status text not null default 'not_tested'
    check (connection_status in ('not_tested', 'connected', 'failed')),
  last_tested_at timestamptz,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.admin_integrations enable row level security;

-- Only enabled workspace admins can read or manage integration metadata.
create policy "admins manage integration metadata"
on public.admin_integrations for all to authenticated
using (
  exists (
    select 1 from public.workspace_members m
    where m.user_id = auth.uid() and m.enabled = true and m.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.workspace_members m
    where m.user_id = auth.uid() and m.enabled = true and m.role = 'admin'
  )
);

revoke all on public.admin_integrations from anon;
grant select, insert, update, delete on public.admin_integrations to authenticated;
