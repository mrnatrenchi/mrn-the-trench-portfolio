import { NextResponse } from "next/server";
import {
  escapeHtml,
  validateContactSubmission,
} from "@/lib/contactHelpers";

interface ContactRequestBody {
  senderName?: unknown;
  senderEmail?: unknown;
  message?: unknown;
  website?: unknown;
}

export async function POST(request: Request) {
  let body: ContactRequestBody;
  try {
    body = (await request.json()) as ContactRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      { status: 400 }
    );
  }

  // Silently accept hidden honeypot trips to deter automated form spam
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, provider: "accepted" });
  }

  const validation = validateContactSubmission({
    senderName: typeof body.senderName === "string" ? body.senderName : "",
    senderEmail: typeof body.senderEmail === "string" ? body.senderEmail : "",
    message: typeof body.message === "string" ? body.message : "",
  });

  if (!validation.valid) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: validation.error },
      { status: 400 }
    );
  }

  const { senderName, senderEmail, message } = validation.sanitized;

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const contactToEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || "mrn.mindoro@gmail.com";
  const contactFromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "mrn the trench Portfolio <onboarding@resend.dev>";

  if (!resendApiKey) {
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        error: "Server email delivery is not configured yet.",
      },
      { status: 503 }
    );
  }

  const safeName = escapeHtml(senderName);
  const safeEmail = escapeHtml(senderEmail);
  const safeMessageHtml = escapeHtml(message).replace(/\r?\n/g, "<br />");

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactFromEmail,
        to: [contactToEmail],
        reply_to: senderEmail,
        subject: `Portfolio Inquiry from ${senderName}`,
        text: [
          `New message from your portfolio (mrn the trench)`,
          "",
          `Name: ${senderName}`,
          `Email: ${senderEmail}`,
          "",
          "Message:",
          message,
        ].join("\n"),
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 580px; margin: 0 auto; color: #0f172a; line-height: 1.6;">
            <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #64748b; margin: 0 0 12px;">
              mrn the trench &middot; Portfolio Inquiry
            </p>
            <h2 style="font-size: 20px; margin: 0 0 16px;">New message from ${safeName}</h2>
            <p style="margin: 0 0 16px; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px;">
              <strong>From:</strong> ${safeName} &lt;<a href="mailto:${safeEmail}" style="color: #0284c7;">${safeEmail}</a>&gt;
            </p>
            <div style="padding: 16px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 8px; font-size: 14px; color: #1e293b;">
              ${safeMessageHtml}
            </div>
            <p style="margin-top: 16px; font-size: 12px; color: #64748b;">
              Hit Reply in your inbox to respond directly to ${safeName}.
            </p>
          </div>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const errorText = await resendResponse.text();
      console.error("[api/contact] Resend error:", resendResponse.status, errorText);
      return NextResponse.json(
        {
          ok: false,
          code: "DELIVERY_FAILED",
          error:
            "Unable to deliver your message right now. Please try again in a moment.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, provider: "resend" });
  } catch (error) {
    console.error("[api/contact] Unexpected error:", error);
    return NextResponse.json(
      {
        ok: false,
        code: "DELIVERY_FAILED",
        error:
          "Network error while sending your message. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
