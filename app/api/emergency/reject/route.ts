// app/api/emergency/reject/route.ts
// POST-only atomic rejection endpoint immune to email link prefetchers/scanners.
import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { verifyRejectToken } from "@/lib/emergency-token";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      requestId?: string;
      exp?: number | string;
      token?: string;
    };

    const requestId = body?.requestId;
    const expNum = Number(body?.exp);
    const token = body?.token;

    if (
      !requestId ||
      !token ||
      !Number.isFinite(expNum) ||
      !verifyRejectToken(requestId, expNum, token)
    ) {
      return NextResponse.json(
        { error: "Invalid or expired rejection token." },
        { status: 403 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();

    // Atomic state transition: only pending requests can be rejected
    const { data, error } = await supabaseAdmin
      .from("emergency_requests")
      .update({
        status: "rejected",
        resolved_at: new Date().toISOString(),
      })
      .eq("id", requestId)
      .eq("status", "pending")
      .select("id, status")
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { error: "Database error updating emergency request." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Request was already resolved or no longer pending.", alreadyResolved: true },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, status: "rejected" });
  } catch (err) {
    console.error("Emergency reject error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
