import { runMockScanAnalysis } from "./mockScanEngine";
import type {
  ScanAnalysisResult,
  ScanItemInput,
  ServiceId,
} from "./types";

export interface ScanServerEnv {
  readonly GEMINI_ENABLED?: string;
  readonly GEMINI_API_KEY?: string;
  readonly [key: string]: string | undefined;
}

export interface ServerScanRequest {
  readonly serviceId: ServiceId;
  readonly items: readonly ScanItemInput[];
  readonly referenceDate?: string;
}

const PLACEHOLDER_KEYS = new Set([
  "",
  "PLACEHOLDER_NOT_SET",
  "YOUR_API_KEY_HERE",
]);

/**
 * Determines whether live server-side Gemini scanning is enabled.
 * Returns false whenever GEMINI_ENABLED !== "true" OR GEMINI_API_KEY is
 * unset / set to a placeholder value.
 */
export function isGeminiLiveEnabled(
  env: ScanServerEnv = process.env
): boolean {
  const flagEnabled = env.GEMINI_ENABLED?.trim().toLowerCase() === "true";
  const key = env.GEMINI_API_KEY?.trim() ?? "";
  return flagEnabled && !PLACEHOLDER_KEYS.has(key);
}

/**
 * Server-side scan entry point used by /api/scan.
 * Never logs or exposes GEMINI_API_KEY.
 * In Step 3 (GEMINI_ENABLED=false or placeholder key), always executes
 * deterministic Mock Mode with zero network calls.
 */
export async function runDocumentScan(
  request: ServerScanRequest,
  env: ScanServerEnv = process.env
): Promise<ScanAnalysisResult> {
  // ponytail: wire @google/genai when isGeminiLiveEnabled(env) is true once GDG credits arrive
  void env;
  return runMockScanAnalysis(request.serviceId, request.items, {
    referenceDate: request.referenceDate,
  });
}
