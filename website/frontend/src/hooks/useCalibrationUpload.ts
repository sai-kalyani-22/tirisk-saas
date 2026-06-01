"use client";
import { useState, useCallback } from "react";
import { runCalibration } from "@/lib/api";
import type { CalibrationApiResponse } from "@/lib/types";

export type UploadState =
  | { phase: "idle" }
  | { phase: "uploading" }
  | { phase: "awaiting_email"; result: CalibrationApiResponse }
  | { phase: "success"; result: CalibrationApiResponse }
  | { phase: "error"; message: string };

export function useCalibrationUpload() {
  const [state, setState] = useState<UploadState>({ phase: "idle" });

  const upload = useCallback(async (file: File) => {
    setState({ phase: "uploading" });
    try {
      const result = await runCalibration(file);
      setState({ phase: "awaiting_email", result });
    } catch (err) {
      setState({
        phase: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }, []);

  const confirmEmail = useCallback(() => {
    setState((prev) => {
      if (prev.phase === "awaiting_email") {
        return { phase: "success", result: prev.result };
      }
      return prev;
    });
  }, []);

  const reset = useCallback(() => setState({ phase: "idle" }), []);

  return { state, upload, confirmEmail, reset };
}
