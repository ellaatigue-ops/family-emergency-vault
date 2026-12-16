// app/api/emergency/notify/route.ts
// Authenticated Resend notification endpoint with 15-minute cooldown and time-bounded HMAC reject link.
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { signRejectToken } from "@/lib/emergency-token";

const NOTIFY_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: Request) {
  try {
    // 1. Verify Supabase Auth Bearer JWT
    const authHeader = request.headers.get("authorization");
    const accessToken = authHeader?.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : null;

    if (!accessToken) {
      return NextResponse.json(
        { error: "Authorization bearer token required." },
        { status: 401 }
      );
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data: callerData, error: callerErr } =
      await supabaseAdmin.auth.getUser(accessToken);

    const callerEmail = callerData?.user?.email?.toLowerCase();
    if (callerErr || !callerEmail) {
      return NextResponse.json({ error: "Invalid session token." }, { status: 401 });
    }

    const body = (await request.json()) as { requestId?: string };
    const requestId = body?.requestId;
    if (!requestId || typeof requestId !== "string") {
      return NextResponse.json({ error: "requestId is required." }, { status: 400 });
    }

    // 2. Fetch request & ensure caller is the legitimate requester
    const { data: reqData, error: reqErr } = await supabaseAdmin
      .from("emergency_requests")
      .select("id, owner_id, requester_email, expires_at, status, last_notified_at")
      .eq("id", requestId)
      .single();

    if (reqErr || !reqData || reqData.status !== "pending") {
      return NextResponse.json(
        { error: "Pending emergency request not found." },
        { status: 404 }
      );
    }

    if (reqData.requester_email.toLowerCase() !== callerEmail) {
      return NextResponse.json(
        { error: "Forbidden: caller does not match requester." },
        { status: 403 }
      );
    }

    // 3. Enforce 15-minute cooldown to prevent email bombing
    if (reqData.last_notified_at) {
      const elapsedMs = Date.now() - new Date(reqData.last_notified_at).getTime();
      if (elapsedMs < NOTIFY_COOLDOWN_MS) {
        return NextResponse.json(
          { error: "Notification recently sent. Please wait before retrying." },
          { status: 429 }
        );
      }
    }

    // 4. Resolve vault owner email
    const { data: ownerData, error: ownerErr } =
      await supabaseAdmin.auth.admin.getUserById(reqData.owner_id);
    const ownerEmail = ownerData?.user?.email;

    if (ownerErr || !ownerEmail) {
      return NextResponse.json({ error: "Vault owner email not found." }, { status: 404 });
    }

    // 5. Build time-bounded HMAC link pointing to READ-ONLY confirmation page (GET does NOT mutate)
    const expUnix = Math.floor(new Date(reqData.expires_at).getTime() / 1000);
    const { token } = signRejectToken(reqData.id, expUnix);
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
      /\/$/,
      ""
    );
    const rejectPageUrl = `${appUrl}/emergency/reject?id=${encodeURIComponent(
      reqData.id
    )}&exp=${expUnix}&token=${token}`;

    const expiresFormatted = new Date(reqData.expires_at).toUTCString();

    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return NextResponse.json(
        { error: "RESEND_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const resend = new Resend(resendKey);
    const fromAddress =
      process.env.RESEND_FROM_EMAIL ||
      "Family Vault Security <security@your-vault-app.com>";

    const { error: mailErr } = await resend.emails.send({
      from: fromAddress,
      to: ownerEmail,
      subject: "Urgent Security Alert: Emergency Access Request to Your Vault",
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 2px solid #dc2626; border-radius: 12px; color: #0f172a;">
          <h2 style="color: #dc2626; margin-top: 0;">Urgent Security Alert: Emergency Access Request</h2>
          <p style="font-size: 15px; line-height: 1.6;">
            Your designated trusted contact (<strong>${reqData.requester_email}</strong>) has requested emergency access to your Family Digital Emergency Vault.
          </p>
          <p style="font-size: 15px; line-height: 1.6;">
            If you do not reject this request, encrypted vault access will be automatically unlocked on:<br />
            <strong>${expiresFormatted}</strong>
          </p>
          <div style="text-align: center; margin: 28px 0;">
            <a href="${rejectPageUrl}" style="background-color: #dc2626; color: #ffffff; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 700; font-size: 15px; display: inline-block;">
              Review &amp; Reject Request (I Am Safe)
            </a>
          </div>
          <p style="font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 12px;">
            For security against automated email scanners, clicking the button opens a confirmation screen where you will confirm rejection.
          </p>
        </div>
      `,
    });

    if (mailErr) {
      return NextResponse.json({ error: mailErr.message }, { status: 500 });
    }

    // 6. Record notification timestamp for cooldown enforcement
    await supabaseAdmin
      .from("emergency_requests")
      .update({ last_notified_at: new Date().toISOString() })
      .eq("id", reqData.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Emergency notify error:", err);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
