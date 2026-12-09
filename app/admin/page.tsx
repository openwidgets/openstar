import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("workspace_members")
    .select("role, enabled")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership?.enabled || membership.role !== "admin") redirect("/");

  const { data: integrations, error } = await supabase
    .from("admin_integrations")
    .select("id, integration_key, category, display_name, enabled, connection_status, last_tested_at, updated_at")
    .order("category")
    .order("display_name");

  return (
    <main style={{maxWidth: 1000, margin: "40px auto", padding: 24}}>
      <p style={{letterSpacing: 2, fontSize: 12}}>NEXUS WORKSPACE · ADMIN</p>
      <h1>Settings & integrations</h1>
      <p>Manage shared connections and AI gateway configuration. Credentials must be stored in a server-side secret manager; this page never displays secret values.</p>
      <section style={{marginTop: 28}}>
        <h2>Integrations</h2>
        {error ? <p role="alert">Could not load integration settings. Apply migration 003 and verify admin access.</p> :
          !integrations?.length ? <p>No integrations configured yet. SAP, AI gateway, and other integration setup will appear here.</p> :
          <table style={{width:"100%", borderCollapse:"collapse", textAlign:"left"}}>
            <thead><tr><th>Name</th><th>Category</th><th>Enabled</th><th>Status</th><th>Last tested</th></tr></thead>
            <tbody>{integrations.map(item => <tr key={item.id}>
              <td>{item.display_name}</td><td>{item.category}</td><td>{item.enabled ? "Yes" : "No"}</td>
              <td>{item.connection_status}</td><td>{item.last_tested_at ? new Date(item.last_tested_at).toLocaleString() : "Never"}</td>
            </tr>)}</tbody>
          </table>}
      </section>
      <section style={{marginTop: 28}}>
        <h2>Security</h2>
        <p>Only workspace admins can access integration metadata. Secret entry, secret-manager storage, and connection testing are not enabled in this initial page.</p>
      </section>
    </main>
  );
}
