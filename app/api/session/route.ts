import { NextResponse } from "next/server";
import { requireRole } from "@/lib/authz";

export async function GET() {
  try {
    const { user, role, sapUserId } = await requireRole("viewer");
    return NextResponse.json({
      user: { id: user.id, email: user.email },
      role,
      sapUserLinked: Boolean(sapUserId)
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "ACCESS_DENIED";
    const status = message === "UNAUTHENTICATED" ? 401 : 403;
    return NextResponse.json({ error: message }, { status });
  }
}
