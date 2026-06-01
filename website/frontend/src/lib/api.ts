import type { CalibrationApiResponse } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function runCalibration(
  file: File
): Promise<CalibrationApiResponse> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_URL}/api/v1/calibrate`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let message = `Server error ${res.status}`;
    try {
      const err = await res.json();
      message = err.detail ?? message;
    } catch {
      // non-JSON error body
    }
    throw new Error(message);
  }

  return res.json() as Promise<CalibrationApiResponse>;
}

export async function trackSubscriptionInterest(email: string, useCase: string) {
  if (!API_URL) return;
  await fetch(`${API_URL}/api/v1/subscription-interest`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      plan: "Free Calibration Check",
      use_case: useCase,
      status: "reviewer_lead",
    }),
  }).catch(() => undefined);
}

export async function trackReportDownload(reportName: string, sourcePage: string) {
  if (!API_URL) return;
  await fetch(`${API_URL}/api/v1/report-downloads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      report_name: reportName,
      source_page: sourcePage,
    }),
  }).catch(() => undefined);
}
