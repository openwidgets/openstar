# Batch 2 — app authorization and audit

## Included
- Supabase membership table with `admin`, `analyst`, `operator`, `viewer` roles
- RLS allowing users to read only their own membership
- Server-side `requireRole()` helper for API routes/server actions
- Server-only audit writer using the Supabase service role
- `/api/session` endpoint to verify signed-in user and workspace membership

## Setup
1. Apply `supabase/migrations/002_authorization_audit.sql` to the Supabase project.
2. Add `SUPABASE_SERVICE_ROLE_KEY` to local `.env.local` and Vercel server environment variables. Never expose it to client code.
3. Sign in once with the intended initial administrator account.
4. In Supabase SQL editor, find that user's UUID in `auth.users`, then insert membership:
   `insert into public.workspace_members(user_id, role) values ('USER-UUID', 'admin');`
5. Call `/api/session` while signed in. A user without an enabled membership receives 403.

## Role intent for this MVP
- viewer: read workspace data
- analyst: read and analyze
- operator: initiate approved business workflows
- admin: manage workspace membership/configuration

These are only app roles. Each SAP read/write must also be authorized by SAP or by a verified mapping to SAP permissions. Do not treat this table as a replacement for SAP authorization objects, and do not trust role claims supplied by the browser.

## Audit usage
Call `writeAudit()` from trusted server routes after authorization decisions and around business operations. Record outcome and non-sensitive identifiers. Do not log access tokens, secrets, or unnecessary personal/business data.

## Remaining
This batch does not yet implement a membership admin UI, SAP identity propagation, or SAP calls. Those are separate steps.
