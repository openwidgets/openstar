import { redirect } from "next/navigation";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import IntegrationCreateForm from "./integration-create-form";
import IntegrationToggle from "./integration-toggle";
import IntegrationMetadataForm from "./integration-metadata-form";
import WorkspaceMemberForm from "./workspace-member-form";

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: members, error: membersError } = auditClient
    ? await auditClient.from("workspace_members").select("user_id, role, enabled, sap_user_id, updated_at").order("role")
    : { data: null, error: new Error("Member administration is not configured") };
    .select("role, enabled").eq("user_id", user.id).maybeSingle();
  if (!membership?.enabled || membership.role !== "admin") redirect("/");

  const { data: integrations, error } = await supabase.from("admin_integrations")
    .select("id, integration_key, category, display_name, config, enabled, connection_status, last_tested_at, updated_at")
    .order("category").order("display_name");

  const auditUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const auditKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const auditClient = auditUrl && auditKey ? createServiceClient(auditUrl, auditKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
  const { data: members, error: membersError } = auditClient
    ? await auditClient.from("workspace_members").select("user_id, role, enabled, sap_user_id, updated_at").order("role")
    : { data: null, error: new Error("Member administration is not configured") };
  const { data: auditEvents, error: auditError } = auditClient
    ? await auditClient.from("workspace_audit").select("id, actor_user_id, action, resource_type, resource_id, outcome, created_at").order("created_at", { ascending: false }).limit(50)
    : { data: null, error: new Error("Audit service is not configured") };

  return <main className="admin-page">
    <header className="admin-header">
      <p className="admin-eyebrow">NEXUS WORKSPACE / ADMIN</p>
      <h1>Settings & integrations</h1>
      <p className="admin-description">Manage shared connections and AI gateway configuration. Credentials belong in a server-side secret manager and are never displayed here.</p>
    </header>
    <section className="admin-section">
      <div className="admin-section-heading"><h2>Integrations</h2><IntegrationCreateForm /></div>
      {error ? <p role="alert" className="admin-notice">Could not load settings. Apply migration 003 and verify admin access.</p> :
       !integrations?.length ? <p className="admin-notice">No integrations configured yet. SAP, AI gateway, and other integration setup will appear here.</p> :
       <div className="admin-table-wrap"><table className="admin-table">
        <thead><tr><th>Name</th><th>Category</th><th>Enabled</th><th>Status</th><th>Last tested</th><th>Control</th><th>Metadata</th></tr></thead>
        <tbody>{integrations.map(item=><tr key={item.id}><td>{item.display_name}</td><td>{item.category}</td><td>{item.enabled ? "Yes" : "No"}</td><td>{item.connection_status}</td><td>{item.last_tested_at ? new Date(item.last_tested_at).toLocaleString() : "Never"}</td><td><IntegrationToggle id={item.id} enabled={item.enabled} /></td><td><IntegrationMetadataForm id={item.id} displayName={item.display_name} config={item.config ?? {}} /></td></tr>)}</tbody>
       </table></div>}
    </section>
    <section className="admin-section">
      <div className="admin-section-heading"><h2>Workspace access</h2><WorkspaceMemberForm /></div>
      {membersError ? <p className="admin-notice">Member list unavailable. Configure the server-side service role.</p> : !members?.length ? <p className="admin-notice">No workspace members configured.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User ID</th><th>Role</th><th>Access</th><th>SAP user</th></tr></thead><tbody>{members.map(member => <tr key={member.user_id}><td>{member.user_id}</td><td>{member.role}</td><td>{member.enabled ? "Enabled" : "Disabled"}</td><td>{member.sap_user_id ?? "—"}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-section">
      <div className="admin-section-heading"><h2>Workspace access</h2><WorkspaceMemberForm /></div>
      {membersError ? <p className="admin-notice">Member list unavailable. Configure the server-side service role.</p> : !members?.length ? <p className="admin-notice">No workspace members configured.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>User ID</th><th>Role</th><th>Access</th><th>SAP user</th></tr></thead><tbody>{members.map(member => <tr key={member.user_id}><td>{member.user_id}</td><td>{member.role}</td><td>{member.enabled ? "Enabled" : "Disabled"}</td><td>{member.sap_user_id ?? "—"}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-section">
      <h2>Recent audit events</h2>
      {auditError ? <p className="admin-notice">Audit events unavailable. Configure the server-side audit service.</p> : !auditEvents?.length ? <p className="admin-notice">No audit events recorded yet.</p> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Resource</th><th>Outcome</th></tr></thead><tbody>{auditEvents.map(event => <tr key={event.id}><td>{new Date(event.created_at).toLocaleString()}</td><td>{event.actor_user_id ?? "System"}</td><td>{event.action}</td><td>{[event.resource_type, event.resource_id].filter(Boolean).join(": ") || "—"}</td><td>{event.outcome}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="admin-section">
      <h2>Security</h2>
      <p className="admin-notice">Only workspace admins can access integration metadata. Secret entry, secret-manager storage, and connection testing are not enabled yet.</p>
    </section>
  </main>;
}
