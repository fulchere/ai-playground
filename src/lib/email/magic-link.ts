import { emailFrom, getResendClient, isEmailConfigured } from "@/lib/email/client";

/** Send a sign-in magic link via Resend (replaces Supabase OTP SMTP). */
export async function sendMagicLinkEmail(opts: {
  to: string;
  url: string;
}): Promise<{ sent: boolean; error?: string }> {
  if (!isEmailConfigured()) {
    return { sent: false, error: "Email not configured" };
  }
  const resend = getResendClient()!;
  const result = await resend.emails.send({
    from: emailFrom(),
    to: opts.to,
    subject: "Sign in to ForgeKit",
    html: `<!doctype html><html><body style="font-family:system-ui,sans-serif;background:#0f0a08;color:#fffbf5;margin:0;padding:32px">
      <p style="font-size:18px;font-weight:600">Sign in to ForgeKit</p>
      <p style="color:#d8c9bd">Click the link below to sign in. It expires in 30 minutes and can be used once.</p>
      <p><a href="${opts.url}" style="display:inline-block;background:#ff4801;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:600">Sign in</a></p>
      <p style="color:#8a7a6d;font-size:13px">If you did not request this, you can ignore this email.</p>
    </body></html>`,
  });
  if (result.error) {
    return { sent: false, error: result.error.message };
  }
  return { sent: true };
}
