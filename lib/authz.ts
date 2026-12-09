import { createClient } from "@/lib/supabase/server";

export type WorkspaceRole = "admin" | "analyst" | "operator" | "viewer";
const rank: Record<WorkspaceRole, number> = {
  viewer: 1, analyst: 2, operator: 3, admin: 4
};

/** Use only in server routes/actions. This is app-level authorization, not a substitute for SAP checks. */
export async function requireRole(minimum: WorkspaceRole = "viewer") {
  const supabase = createClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) throw new Error("UNAUTHENTICATED");

  const { data: membership, error } = await supabase
    .from("workspace_members")
    .select("role, enabled, sap_user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !membership || !membership.enabled) throw new Error("WORKSPACE_ACCESS_DENIED");
  const role = membership.role as WorkspaceRole;
  if (!(role in rank) || rank[role] < rank[minimum]) throw new Error("INSUFFICIENT_WORKSPACE_ROLE");

  return { user, role, sapUserId: membership.sap_user_id as string | null };
}
