"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/authz";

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
    integration_key, display_name, category, config, enabled: false,
    updated_by: user.id
  });
  if (error) throw new Error("Could not save integration; check its key and database migration");
  revalidatePath("/admin");
}
