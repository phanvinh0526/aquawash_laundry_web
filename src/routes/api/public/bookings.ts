import { randomUUID } from "node:crypto";
import type {} from "@tanstack/react-start";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@aquawashservices.com.au";
// Sender must be on a domain verified in Resend.
// Display names with apostrophes or commas must be quoted: "Company Name" <email@domain.com>
const FROM_EMAIL = process.env.FROM_EMAIL ?? "AquaWash Kensington <bookings@aquawashservices.com.au>";

/** Resend rejects unquoted display names that contain `'`, `,`, etc. */
function normalizeFromEmail(from: string): string {
  const trimmed = from.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return trimmed;

  const match = trimmed.match(/^(.+?)\s*<([^>]+)>$/);
  if (!match) return trimmed;

  const name = match[1].trim().replace(/^"(.*)"$/, "$1");
  const email = match[2].trim();
  if (/[,;"<>()]|'/.test(name)) {
    return `"${name.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}" <${email}>`;
  }
  return `${name} <${email}>`;
}

const BookingSchema = z.object({
  customerType: z.enum([
    "Residential",
    "NDIS",
    "Business",
    "Commercial",
    "Holiday Rental",
    "Other",
  ]),
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  phone: z.string().trim().min(5).max(40),
  pickupAddress: z.string().trim().min(3).max(500),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pickupTimeSlot: z.enum(["Morning (8am - 12pm)", "Afternoon (12pm - 5pm)", "Evening (5pm - 8pm)"]),
  recurring: z.boolean(),
  recurringFrequency: z.enum(["Weekly", "Fortnightly", "Monthly"]).optional().nullable(),
  specialInstructions: z.string().trim().max(1000).optional().nullable(),
  deliveryInstructions: z.string().trim().max(1000).optional().nullable(),
  acceptedTerms: z.literal(true),
});

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml(b: z.infer<typeof BookingSchema>, id: string): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;font-size:13px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#0f172a;font-size:14px;font-weight:500;">${escapeHtml(value)}</td></tr>`;
  return `<!doctype html><html><body style="font-family:Arial,sans-serif;background:#f8fafc;padding:24px;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
      <div style="background:linear-gradient(135deg,#0ea5e9,#22d3ee);padding:24px;color:#ffffff;">
        <h1 style="margin:0;font-size:22px;">New Booking Request</h1>
        <p style="margin:6px 0 0;opacity:.9;font-size:13px;">Reference: ${escapeHtml(id)}</p>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        ${row("Customer Type", b.customerType)}
        ${row("Name", `${b.firstName} ${b.lastName}`)}
        ${row("Email", b.email || "—")}
        ${row("Phone", b.phone)}
        ${row("Pickup Address", b.pickupAddress)}
        ${row("Pickup Date", b.pickupDate)}
        ${row("Time Slot", b.pickupTimeSlot)}
        ${row("Recurring", b.recurring ? `Yes — ${b.recurringFrequency ?? ""}` : "No")}
        ${b.specialInstructions ? row("Special Instructions", b.specialInstructions) : ""}
        ${b.deliveryInstructions ? row("Delivery Instructions", b.deliveryInstructions) : ""}
      </table>
      <div style="padding:16px 24px;background:#f1f5f9;color:#64748b;font-size:12px;">
        Submitted via the AquaWash Kensington website booking form.
      </div>
    </div>
  </body></html>`;
}

async function sendEmail(html: string, subject: string): Promise<void> {
  const RESEND_API_KEY = process.env.RESEND_API_KEY;

  if (!RESEND_API_KEY) {
    throw new Error("Email service not configured. Set RESEND_API_KEY in your environment.");
  }

  const payload = {
    from: normalizeFromEmail(FROM_EMAIL),
    to: [ADMIN_EMAIL],
    subject,
    html,
  };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${RESEND_API_KEY}`,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Email send failed [${res.status}]: ${body}`);
  }
}

// In-memory IP rate limit: max 5 booking submissions per IP per 10 minutes.
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitStore = new Map<string, number[]>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const hits = (rateLimitStore.get(ip) ?? []).filter((t) => t > windowStart);
  if (hits.length >= RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((hits[0] + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitStore.set(ip, hits);
    return { allowed: false, retryAfterSec };
  }
  hits.push(now);
  rateLimitStore.set(ip, hits);
  return { allowed: true, retryAfterSec: 0 };
}

function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() ??
    "unknown"
  );
}

export const Route = createFileRoute("/api/public/bookings")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const ip = getClientIp(request);
        const rl = checkRateLimit(ip);
        if (!rl.allowed) {
          return new Response(
            JSON.stringify({ error: "Too many requests. Please try again later." }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Retry-After": String(rl.retryAfterSec),
              },
            },
          );
        }

        let payload: unknown;
        try {
          payload = await request.json();
        } catch {
          return new Response(JSON.stringify({ error: "Invalid JSON" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const parsed = BookingSchema.safeParse(payload);
        if (!parsed.success) {
          console.error("[bookings] Validation failed:", parsed.error.flatten());
          const isDev = process.env.NODE_ENV === "development";
          return new Response(
            JSON.stringify({
              error: "Validation failed",
              ...(isDev ? { details: parsed.error.flatten() } : {}),
            }),
            { status: 400, headers: { "Content-Type": "application/json" } },
          );
        }

        const b = parsed.data;
        const bookingId = randomUUID();

        try {
          const html = buildEmailHtml(b, bookingId);
          await sendEmail(html, `New booking from ${b.firstName} ${b.lastName}`);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          console.error("Booking email failed:", err);
          const isDev = process.env.NODE_ENV === "development";
          return new Response(
            JSON.stringify({
              error: isDev ? message : "Could not send booking email",
            }),
            {
              status: 500,
              headers: { "Content-Type": "application/json" },
            },
          );
        }

        return new Response(JSON.stringify({ success: true, id: bookingId }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
