# Enterprise Workspace — Batch 1 foundation

This is a Next.js starter for the compact, mostly monochrome workspace.

## Included
- Microsoft sign-in through Supabase Auth's Azure provider
- Auth callback and sign-out
- Workspace shell with cockpit navigation, dashboard tabs, and compact chat panel
- No SAP calls yet; later batches will add SAP BTP connectivity and server-side authorization

## Setup
1. Create a Supabase project.
2. In Supabase Auth, enable the Azure (Microsoft) provider and configure its client ID/secret and tenant details using your organization's Entra configuration.
3. Set the Supabase Auth redirect URL to `http://localhost:3000/auth/callback` for local development, and add your deployed Vercel callback URL later.
4. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon key. Add `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.
5. Install and run:
   ```bash
   npm install
   npm run dev
   ```
6. Deploy to Vercel and set the same environment variables there.

## Security notes
- Do not put SAP credentials, client secrets, or service-role keys in browser code or `NEXT_PUBLIC_*` variables.
- Supabase Azure provider setup and Entra redirect/consent must be completed by an administrator.
- This batch does not yet implement app roles, SAP authorization mapping, or SAP connectivity.
- The next batch should add server-side authorization and an audit model before exposing business data/actions.

## Next integration batches
1. Authorization model and audit trail.
2. SAP BTP destination-backed server integration.
3. First read-only cockpit/API flow, then controlled write workflows.
