import { createClient } from "@supabase/supabase-js";

/** Server-only. Requires SUPABASE_SERVICE_ROLE_KEY; never import into client components. */
export async function writeAudit(input: {
  actorUserId?: string | null;
  action: string;
  resourceType?: string;
  resourceId?: string;
  outcome: "allowed" | "denied" | "error";
  details?: Record<string, unknown>;
}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Audit service is not configured");

  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { error } = await admin.from("workspace_audit").insert({
    actor_user_id: input.actorUserId ?? null,
    action: input.action,
    resource_type: input.resourceType ?? null,
    resource_id: input.resourceId ?? null,
    outcome: input.outcome,
    details: input.details ?? {}
  });
  if (error) throw new Error(`Audit write failed: ${error.message}`);
}
