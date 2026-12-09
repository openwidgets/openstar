"use client";

import { upsertWorkspaceMember } from "./actions";

export default function WorkspaceMemberForm() {
  return <form action={upsertWorkspaceMember} className="admin-form admin-member-form">
    <label>Supabase user UUID<input name="user_id" required placeholder="User UUID from Supabase Auth" /></label>
    <label>Role<select name="role" defaultValue="viewer"><option value="viewer">Viewer</option><option value="analyst">Analyst</option><option value="operator">Operator</option><option value="admin">Admin</option></select></label>
    <label>Access<select name="enabled" defaultValue="true"><option value="true">Enabled</option><option value="false">Disabled</option></select></label>
    <p className="admin-notice">Creates or updates a membership for an existing Supabase Auth user. You cannot remove your own admin access.</p>
    <button className="primary" type="submit">Save member access</button>
  </form>;
}
