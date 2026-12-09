"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { requireRole } from "@/lib/authz";
import { writeAudit } from "@/lib/audit";

export async function createIntegration(formData: FormData) {
  const { user } = await requireRole("admin");
  const integration_key = String(formData.get("integration_key") || "").trim();
  const display_name = String(formData.get("display_name") || "").trim();
  const category = String(formData.get("category") || "");
  const rawConfig = String(formData.get("config") || "{}");

  if (!/^[a-z0-9][a-z0-9_-]{1,63}$/.test(integration_key)) throw new Error("Invalid integration key");
  if (!display_name || display_name.length > 120) throw new Error("Invalid display name");
  if (!["sap", "ai_gateway", "other"].includes(category)) throw new Error("Invalid category");

  let config: unknown;
  try { config = JSON.parse(rawConfig); } catch { throw new Error("Configuration must be valid JSON"); }
  if (!config || typeof config !== "object" || Array.isArray(config)) throw new Error("Configuration must be a JSON object");
  const supabase = createClient();
  const { error } = await supabase.from("admin_integrations").insert({
    integration_key, display_name, category, config, enabled: false, updated_by: user.id
  });
  if (error) throw new Error("Could not save integration; check its key and database migration");
  await writeAudit({ actorUserId: user.id, action: "admin.integration.create", resourceType: "admin_integration", resourceId: integration_key, outcome: "allowed", details: { category, display_name } });
  revalidatePath("/admin");
}

export async function setIntegrationEnabled(formData: FormData) {
  const { user } = await requireRole("admin");
  const id = String(formData.get("id") || "");
  const enabled = String(formData.get("enabled") || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("Invalid integration id");
  if (enabled !== "true" && enabled !== "false") throw new Error("Invalid enabled value");
  const supabase = createClient();
  const { error } = await supabase.from("admin_integrations")
    .update({ enabled: enabled === "true", updated_by: user.id, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("Could not update integration");
  await writeAudit({ actorUserId: user.id, action: enabled === "true" ? "admin.integration.enable" : "admin.integration.disable", resourceType: "admin_integration", resourceId: id, outcome: "allowed" });
  revalidatePath("/admin");
}

export async function updateIntegrationMetadata(formData: FormData) {
  const { user } = await requireRole("admin");
  const id = String(formData.get("id") || "");
  const display_name = String(formData.get("display_name") || "").trim();
  const rawConfig = String(formData.get("config") || "{}");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error("Invalid integration id");
  if (!display_name || display_name.length > 120) throw new Error("Invalid display name");
  let config: unknown;
  try { config = JSON.parse(rawConfig); } catch { throw new Error("Configuration must be valid JSON"); }
  if (!config || typeof config !== "object" || Array.isArray(config)) throw new Error("Configuration must be a JSON object");
  const supabase = createClient();
  const { error } = await supabase.from("admin_integrations")
    .update({ display_name, config, updated_by: user.id, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw new Error("Could not update integration metadata");
  await writeAudit({ actorUserId: user.id, action: "admin.integration.update_metadata", resourceType: "admin_integration", resourceId: id, outcome: "allowed", details: { display_name } });
  revalidatePath("/admin");
}


export async function upsertWorkspaceMember(formData: FormData) {
  const { user } = await requireRole("admin");
  const userId = String(formData.get("user_id") || "").trim();
  const role = String(formData.get("role") || "");
  const enabled = String(formData.get("enabled") || "");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) throw new Error("Enter a valid Supabase user UUID");
  if (!["admin", "analyst", "operator", "viewer"].includes(role)) throw new Error("Invalid workspace role");
  if (enabled !== "true" && enabled !== "false") throw new Error("Invalid enabled value");
  if (userId === user.id && (role !== "admin" || enabled !== "true")) throw new Error("You cannot remove your own admin access");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Member administration is not configured");
  const admin = createServiceClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await admin.from("workspace_members").upsert({
    user_id: userId, role, enabled: enabled === "true", updated_at: new Date().toISOString()
  }, { onConflict: "user_id" });
  if (error) throw new Error("Could not save workspace membership");
  await writeAudit({ actorUserId: user.id, action: "admin.member.upsert", resourceType: "workspace_member", resourceId: userId, outcome: "allowed", details: { role, enabled: enabled === "true" } });
  revalidatePath("/admin");
}
