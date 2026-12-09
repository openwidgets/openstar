# Admin settings foundation

Migration `003_admin_integrations.sql` adds admin-managed metadata for SAP, AI gateways, and other integrations. It stores non-secret configuration and an optional secret-manager reference; it is not a credential vault and does not yet implement a settings UI, secret-manager adapter, or connection-test workflow.

Apply migrations in order. Before production use, add a server-side secret manager integration and ensure secrets are never returned to browser clients or logged. The existing Batch 3 SAP route still uses server environment configuration and is not yet wired to this table.