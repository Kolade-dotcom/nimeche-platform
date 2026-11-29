import { readFile } from "node:fs/promises";
import path from "node:path";

import { siteUrl } from "@/lib/env";

/**
 * Transactional email.
 *
 * With no RESEND_API_KEY the message is printed to the server console instead
 * of sent, and the link is right there to click. The whole sign-up and reset
 * flow is therefore testable before anyone has signed up for Resend, which is
 * the difference between a volunteer trying it on a Saturday and giving up.
 */
type Message = { to: string; subject: string; text: string; html?: string };

async function deliver(message: Message): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "NiMechE-SF <onboarding@resend.dev>";

  if (!apiKey) {
    console.info(
      [
        "",
        "─".repeat(72),
        "  EMAIL NOT SENT - no RESEND_API_KEY. It would have said:",
        `  To:      ${message.to}`,
        `  Subject: ${message.subject}`,
        "",
        message.text.replace(/^/gm, "  "),
        "─".repeat(72),
        "",
      ].join("\n")
    );
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      attachments: message.html ? [{
        filename: "nimeche.png",
        content_id: "chapter-logo",
        content: await readFile(path.join(process.cwd(), "public/icons/app-192.png"), "base64"),
      }] : undefined,
    }),
  });

  if (!response.ok) {
    // Thrown rather than swallowed: a certificate email in spam is a support
    // ticket, and one that never left is worse (dev plan section 3.1).
    throw new Error(`Resend refused the message: ${response.status}`);
  }
}

export function sendVerificationEmail(to: string, name: string, token: string) {
  const link = siteUrl(`/verify-email?token=${encodeURIComponent(token)}`);
  return deliver({
    to,
    subject: "Confirm your NiMechE-SF account",
    text: [
      `Hello ${name},`,
      "",
      "Open this link to confirm your address and finish signing up:",
      link,
      "",
      "It works for 24 hours. If you did not sign up, ignore this - nothing",
      "happens until the link is opened.",
      "",
      "NiMechE-SF, Tech-U",
    ].join("\n"),
  });
}

export function sendMemberApprovalEmail(to: string, name: string) {
  const link = siteUrl("/sign-in");
  return deliver({
    to,
    subject: "Your NiMechE-SF membership has been approved",
    text: [
      `Hello ${name},`,
      "",
      "Great news — your NiMechE-SF membership has been approved by an executive.",
      "You can now sign in to your member portal at:",
      link,
      "",
      "Welcome to the branch.",
      "",
      "NiMechE-SF, Tech-U",
    ].join("\n"),
  });
}

export function sendCertificateIssuedEmail(
  to: string,
  name: string,
  credentialTitle: string,
  verificationCode: string,
  verifyUrl: string
) {
  return deliver({
    to,
    subject: `Your NiMechE-SF certificate: ${credentialTitle}`,
    text: [
      `Hello ${name},`,
      "",
      `Your certificate for "${credentialTitle}" has been issued.`,
      "",
      "Verification code:",
      verificationCode,
      "",
      "Anyone can verify this certificate at:",
      verifyUrl,
      "",
      "NiMechE-SF, Tech-U",
    ].join("\n"),
  });
}

function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function sendPasswordResetEmail(to: string, name: string, token: string) {
  const link = siteUrl(`/reset-password?token=${encodeURIComponent(token)}`);
  return deliver({
    to,
    subject: "Set a new NiMechE-SF password",
    html: `<!doctype html>
<html lang="en"><head><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;background:#f5f5ef;color:#193b30;font:16px/1.55 Arial,sans-serif">
  <div style="max-width:520px;margin:24px auto;background:#fff;border-top:5px solid #175b45;padding:24px">
    <table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td><img src="cid:chapter-logo" alt="" width="52" height="52" style="display:block"></td>
      <td style="padding-left:12px"><strong>NiMechE Student Forum</strong><br>AATU Chapter · Ibadan</td>
    </tr></table>
    <h1 style="font: bold 30px/1.2 Georgia,serif;margin:32px 0 20px">Reset your password</h1>
    <p>Hello ${escapeHtml(name)},</p>
    <p>You requested a new password for your member account. This link works once and expires in 60 minutes.</p>
    <p style="margin:24px 0"><a href="${escapeHtml(link)}" style="display:inline-block;background:#175b45;color:white;border:12px solid #175b45;border-radius:6px;font-weight:bold;text-decoration:none">Reset my password</a></p>
    <p>If you didn’t request this, you can ignore this email. Your password stays the same.</p>
    <p style="border-top:1px solid #d6dfd6;padding-top:16px;font-size:14px">If the button doesn’t open, copy this link into your browser:<br>
    <a href="${escapeHtml(link)}" style="color:#175b45;word-break:break-all">${escapeHtml(link)}</a></p>
  </div>
</body></html>`,
    text: [
      `Hello ${name},`,
      "",
      "Open this link to set a new password:",
      link,
      "",
      "It works for 60 minutes and once only. If you did not ask for it,",
      "ignore this - your password has not changed.",
      "",
      "NiMechE-SF, Tech-U",
    ].join("\n"),
  });
}

export function sendEventRegistrationEmail(
  to: string,
  name: string,
  eventTitle: string,
  startsAt: Date
) {
  // Format the date simply without date-fns to avoid any import issues in edge contexts
  const dateStr = startsAt.toDateString();
  const timeStr = startsAt.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return deliver({
    to,
    subject: `You are registered for ${eventTitle}`,
    text: [
      `Hello ${name},`,
      "",
      `You are registered for: ${eventTitle}`,
      `Date: ${dateStr} at ${timeStr}`,
      "",
      "Sign in to view full event details:",
      siteUrl("/me/events"),
      "",
      "NiMechE-SF, Tech-U",
    ].join("\n"),
  });
}

