import { NextRequest, NextResponse } from "next/server";

const MAX_BODY_BYTES = 16 * 1024;
const MAX_FIELD_LENGTH = 2_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;
const SERVICES = new Set([
  "Model Validation",
  "Calibration & Audit Report",
  "Explainability",
  "Full Package",
  "Free Calibration Check",
]);

const buckets = new Map<string, number[]>();

interface ContactPayload {
  name?: unknown;
  company?: unknown;
  email?: unknown;
  message?: unknown;
  service?: unknown;
  website?: unknown;
}

async function forwardToBackend(payload: ReturnType<typeof validatePayload>, req: NextRequest) {
  const apiUrl = process.env.TIRISK_API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("Backend API URL is not configured.");
  }

  const res = await fetch(`${apiUrl}/api/v1/leads`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": req.headers.get("user-agent") ?? "tirisk-frontend",
      "X-Forwarded-For": clientIp(req),
    },
    body: JSON.stringify({
      ...payload,
      source_page: "/contact",
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("[CONTACT LEAD] backend store failed", {
      status: res.status,
      detail: detail.slice(0, 500),
    });
    throw new Error("Could not store contact request.");
  }

  return { forwarded: true };
}

function securityHeaders() {
  return {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };
}

function json(body: unknown, init?: ResponseInit) {
  return NextResponse.json(body, {
    ...init,
    headers: {
      ...securityHeaders(),
      ...(init?.headers ?? {}),
    },
  });
}

function clientIp(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",", 1)[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function rateLimit(req: NextRequest) {
  const key = clientIp(req);
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    return false;
  }
  recent.push(now);
  buckets.set(key, recent);
  return true;
}

function cleanString(value: unknown, field: string, required = false) {
  if (typeof value !== "string") {
    if (required) throw new Error(`${field} is required.`);
    return "";
  }
  const clean = value.trim();
  if (required && !clean) throw new Error(`${field} is required.`);
  if (clean.length > MAX_FIELD_LENGTH) throw new Error(`${field} is too long.`);
  return clean;
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePayload(body: ContactPayload) {
  if (typeof body.website === "string" && body.website.trim()) {
    throw new Error("Spam submission rejected.");
  }

  const name = cleanString(body.name, "Name", true);
  const company = cleanString(body.company, "Company", true);
  const email = cleanString(body.email, "Email", true).toLowerCase();
  const message = cleanString(body.message, "Message");
  const service = cleanString(body.service, "Service");

  if (!validateEmail(email)) throw new Error("Enter a valid email address.");
  if (service && !SERVICES.has(service)) throw new Error("Select a valid service interest.");

  return { name, company, email, message, service };
}

export async function POST(req: NextRequest) {
  try {
    if (!rateLimit(req)) {
      return json({ success: false, error: "Too many messages. Please try again in a minute." }, { status: 429 });
    }

    const contentType = req.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
      return json({ success: false, error: "Send contact requests as JSON." }, { status: 415 });
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return json({ success: false, error: "Message is too large." }, { status: 413 });
    }

    const payload = validatePayload(JSON.parse(raw) as ContactPayload);

    const forward = await forwardToBackend(payload, req);

    // Fallback hook: do not log full messages or raw PII.
    console.log("[CONTACT LEAD]", {
      timestamp: new Date().toISOString(),
      company: payload.company,
      service: payload.service,
      email_domain: payload.email.split("@")[1] ?? "unknown",
      has_message: Boolean(payload.message),
      backend_forwarded: forward.forwarded,
    });

    return json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not submit contact request.";
    return json({ success: false, error: message }, { status: 400 });
  }
}
