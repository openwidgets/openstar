import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";
import { sapGet } from "@/lib/sap/client";

/** Read-only procurement starter endpoint; SAP-side authorization still applies. */
export async function GET() {
  try {
    await requireRole("viewer");
    const path = process.env.SAP_PURCHASE_ORDERS_PATH;
    if (!path) return NextResponse.json({ error: "SAP procurement endpoint is not configured" }, { status: 503 });
    const data = await sapGet<unknown>(path);
    return NextResponse.json({ data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN_ERROR";
    if (message === "UNAUTHENTICATED") return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
    if (["WORKSPACE_ACCESS_DENIED", "INSUFFICIENT_WORKSPACE_ROLE"].includes(message)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    if (message === "SAP_API_NOT_CONFIGURED") return NextResponse.json({ error: "SAP API is not configured" }, { status: 503 });
    return NextResponse.json({ error: "SAP procurement request failed" }, { status: 502 });
  }
}
