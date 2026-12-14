import type { ActionFunctionArgs } from "react-router";
import nodemailer from "nodemailer";
import { MAX_EMAIL, MAX_MESSAGE, MAX_NAME, isValidEmail } from "~/lib/contact";
import { SITE_URL } from "~/lib/seo";

const MAX_BODY_BYTES = 20_000;
const MAX_TOPIC = 50;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_TOTAL = 30;

// In-memory, so each server instance keeps its own count.
let recent: { ip: string | null; at: number }[] = [];

function isRateLimited(ip: string | null) {
  const now = Date.now();
  recent = recent.filter((r) => now - r.at < WINDOW_MS);
  if (recent.length >= MAX_TOTAL) return true;
  if (ip && recent.filter((r) => r.ip === ip).length >= MAX_PER_IP) return true;
  recent.push({ ip, at: now });
  return false;
}

function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    null
  );
}

function json(data: unknown, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function action({ request }: ActionFunctionArgs) {
  if (request.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ error: "That message is too long." }, 413);

    let body: Record<string, unknown> | null;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request." }, 400);
    }

    // Hidden field people never see. Report success so bots don't retry.
    if (text(body?.contact_ref)) return json({ ok: true }, 200);

    const name = text(body?.name).replace(/\s+/g, " ");
    const email = text(body?.email);
    const topic = text(body?.topic).replace(/\s+/g, " ").slice(0, MAX_TOPIC);
    const content = text(body?.message);

    if (!name || !email || !content) return json({ error: "Please fill out all fields." }, 400);
    if (email.length > MAX_EMAIL || !isValidEmail(email)) {
      return json({ error: "That email doesn't look quite right." }, 400);
    }
    if (name.length > MAX_NAME) return json({ error: "That name is too long." }, 400);
    if (content.length > MAX_MESSAGE) return json({ error: "That message is too long." }, 400);

    if (isRateLimited(clientIp(request))) {
      return json({ error: "Too many messages. Please try again in a few minutes." }, 429);
    }

    const message = topic ? `[${topic}]\n\n${content}` : content;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.MAIL_USER}>`,
      to: "franeadriane10@gmail.com",
      replyTo: email,
      subject: `New message from ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; background: #ffffff;">
          <div style="padding: 24px 28px 20px; border-bottom: 1px solid #eaeaea;">
            <p style="margin: 0 0 4px; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #999;">
              Portfolio Contact Form
            </p>
            <h1 style="margin: 0; font-size: 20px; color: #111;">New message from ${escapeHtml(name)}</h1>
          </div>

          <div style="padding: 24px 28px;">
            <table role="presentation" style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr>
                <td style="padding: 6px 0; width: 90px; font-size: 13px; color: #888; vertical-align: top;">Name</td>
                <td style="padding: 6px 0; font-size: 14px; color: #111;">${escapeHtml(name)}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; width: 90px; font-size: 13px; color: #888; vertical-align: top;">Email</td>
                <td style="padding: 6px 0; font-size: 14px;">
                  <a href="mailto:${escapeHtml(email)}" style="color: #2563eb; text-decoration: none;">${escapeHtml(email)}</a>
                </td>
              </tr>
            </table>

            <p style="margin: 0 0 8px; font-size: 13px; color: #888;">Message</p>
            <div style="background: #f6f6f7; border: 1px solid #ececec; border-radius: 8px; padding: 16px; font-size: 14px; line-height: 1.6; color: #222; white-space: pre-wrap;">${escapeHtml(message)}</div>
          </div>

          <div style="padding: 16px 28px; border-top: 1px solid #eaeaea;">
            <p style="margin: 0; font-size: 12px; color: #aaa;">
              Sent via the contact form on <a href="${SITE_URL}" style="color: #999;">${new URL(SITE_URL).host}</a> — reply directly to this email to respond to ${escapeHtml(name)}.
            </p>
          </div>
        </div>
      `,
    });

    return json({ ok: true }, 200);
  } catch (err) {
    console.error("Contact form error:", err);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}

function escapeHtml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}