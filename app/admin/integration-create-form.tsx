"use client";

import { useState } from "react";
import { createIntegration } from "./actions";

export default function IntegrationCreateForm() {
  const [open, setOpen] = useState(false);
  return <section className="admin-create">
    <button type="button" onClick={() => setOpen(v => !v)}>{open ? "Close" : "+ Add integration"}</button>
    {open && <form action={createIntegration} className="admin-form">
      <label>Integration key<input name="integration_key" required pattern="[a-z0-9][a-z0-9_-]{1,63}" placeholder="sap_procurement" /></label>
      <label>Display name<input name="display_name" required maxLength={120} placeholder="SAP Procurement" /></label>
      <label>Category<select name="category" defaultValue="sap"><option value="sap">SAP</option><option value="ai_gateway">AI gateway</option><option value="other">Other</option></select></label>
      <label>Non-secret configuration (JSON)<textarea name="config" rows={4} defaultValue="{}" /></label>
      <p className="admin-notice">Do not enter passwords, API keys, tokens, or other secrets here.</p>
      <button className="primary" type="submit">Save integration</button>
    </form>}
  </section>;
}
