import { NextResponse } from "next/server";
import { CHECKLISTS } from "@/lib/checklists";
import { runDocumentScan } from "@/lib/scanService";
import type { ScanItemInput, ServiceId } from "@/lib/types";

interface ScanApiBody {
  readonly serviceId?: string;
  readonly items?: readonly ScanItemInput[];
  readonly referenceDate?: string;
}

/**
 * POST /api/scan
 * Server-side document scan endpoint.
 * - API key read exclusively on the server; never returned or logged.
 * - No image storage, no database writes.
 * - With GEMINI_ENABLED=false (default) or placeholder GEMINI_API_KEY,
 *   returns deterministic Mock Mode results with zero external network calls.
 */
export async function POST(request: Request): Promise<NextResponse> {
  let body: ScanApiBody;
  try {
    body = (await request.json()) as ScanApiBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const serviceId = body.serviceId as ServiceId | undefined;
  if (
    !serviceId ||
    !Object.prototype.hasOwnProperty.call(CHECKLISTS, serviceId)
  ) {
    return NextResponse.json(
      { error: "Invalid or unsupported Punjab serviceId" },
      { status: 400 }
    );
  }

  const items = Array.isArray(body.items) ? body.items : [];

  const result = await runDocumentScan({
    serviceId,
    items,
    referenceDate: body.referenceDate,
  });

  return NextResponse.json(result, { status: 200 });
}
