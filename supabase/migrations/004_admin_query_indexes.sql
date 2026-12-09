-- Batch 4: indexes for the admin integration and audit views.
-- Apply after migrations 002 and 003.

create index if not exists workspace_audit_created_at_idx
  on public.workspace_audit (created_at desc);

create index if not exists workspace_audit_actor_created_at_idx
  on public.workspace_audit (actor_user_id, created_at desc);

create index if not exists admin_integrations_category_name_idx
  on public.admin_integrations (category, display_name);

create index if not exists workspace_members_role_idx
  on public.workspace_members (role);
