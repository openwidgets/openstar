"use client";

import { setIntegrationEnabled } from "./actions";

export default function IntegrationToggle({ id, enabled }: { id: string; enabled: boolean }) {
  return <form action={setIntegrationEnabled}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="enabled" value={String(!enabled)} />
    <button type="submit">{enabled ? "Disable" : "Enable"}</button>
  </form>;
}
