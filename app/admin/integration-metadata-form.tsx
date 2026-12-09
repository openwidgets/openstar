"use client";

import { useState } from "react";
import { updateIntegrationMetadata } from "./actions";

export default function IntegrationMetadataForm({ id, displayName, config }: { id: string; displayName: string; config: Record<string, unknown> }) {
  const [open, setOpen] = useState(false);
  return <section className="admin-create">
    <button type="button" onClick={() => setOpen(v => !v)}>{open ? "Close editor" : "Edit metadata"}</button>
    {open && <form action={updateIntegrationMetadata} className="admin-form">
      <input type="hidden" name="id" value={id} />
      <label>Display name<input name="display_name" required maxLength={120} defaultValue={displayName} /></label>
      <label>Non-secret configuration (JSON)<textarea name="config" rows={4} defaultValue={JSON.stringify(config ?? {}, null, 2)} /></label>
      <p className="admin-notice">Do not enter passwords, API keys, tokens, or other secrets here.</p>
      <button className="primary" type="submit">Save changes</button>
    </form>}
  </section>;
}
