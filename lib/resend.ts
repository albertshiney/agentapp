import "server-only";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
export const resend = new Resend(apiKey ?? "missing");
export const RESEND_FROM = process.env.RESEND_FROM ?? "Agentapp <onboarding@agentapp.dev>";

export function magicLinkEmail(url: string, host: string) {
  return {
    subject: `Sign in to Agentapp`,
    html: `<!doctype html><html><body style="font-family:system-ui,sans-serif;background:#0a0a0a;color:#f4f4f5;padding:40px">
      <div style="max-width:480px;margin:0 auto;background:#111114;border:1px solid #232329;border-radius:16px;padding:32px">
        <div style="font-size:14px;letter-spacing:0.06em;color:#a1a1aa;text-transform:uppercase">Agentapp</div>
        <h1 style="font-size:22px;margin:16px 0 8px">Sign in to your assistant</h1>
        <p style="color:#a1a1aa;margin:0 0 24px">Click the button below to continue to <b style="color:#f4f4f5">${host}</b>. This link expires in 24 hours.</p>
        <a href="${url}" style="display:inline-block;background:#5b8def;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:600">Sign in</a>
        <p style="color:#71717a;font-size:12px;margin-top:32px">Didn't request this? You can safely ignore this email.</p>
      </div>
    </body></html>`,
    text: `Sign in to Agentapp: ${url}`,
  };
}
