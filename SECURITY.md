# SECURITY — Sarkari Form Dost

## 1. API Key & Secret Management
- Gemini API calls MUST run **server-side only** (Next.js Route Handlers / Server Actions).
- `GEMINI_API_KEY` MUST reside only in `.env.local` (ignored by Git via `.gitignore`).
- Never prefix Gemini secrets with `NEXT_PUBLIC_`.
- Never commit, print, log, or serialize `GEMINI_API_KEY` in client responses or error payloads.

## 2. Zero Image Persistence
- Document photos uploaded or captured by the user are processed **strictly in memory** (e.g., `URL.createObjectURL` for local preview or transient memory during server request execution) and discarded immediately when removed or when the session/request completes.
- Images MUST NEVER be written to disk, databases, `localStorage`, cloud storage buckets, analytics, or server logs.

## 3. Zero PII Database & CNIC Masking
- The application uses **no database** for personal user data.
- Full 13-digit CNIC numbers MUST NEVER be stored or logged.
- Whenever a CNIC number is displayed in Scan/Analysis diagnostics, mask all digits except the last 4 (e.g., `*****-****567-1` or `*********5671`).
- On My Packet, WhatsApp share links, and spoken audio summaries, **no CNIC numbers at all** (not even masked ones) are included.

## 4. Guide-Only & Anti-Phishing Guarantees
- Every user-facing flow displays a clear disclaimer: Sarkari Form Dost is an informational guide only, not a government service.
- The app NEVER submits forms or documents to any government portal.
- The app NEVER asks for OTPs, passwords, PINs, biometrics, or payments.

## 5. Demo Data Policy
- Mock Mode and automated tests MUST use clearly marked fake `SAMPLE` documents only (synthetic names and dummy numbers).
- Never prompt developers, judges, or users for a real CNIC during testing or demo flows.

## 6. Deterministic Guardrail Against LLM Hallucination
- LLM output is treated as untrusted extraction/explanation data only.
- Official requirements live exclusively in `src/lib/checklists.ts`.
- `src/lib/checklistEngine.ts` deterministically evaluates readiness, excludes `"reported"` and `"unverified"` items from the Ready Score, rejects any invented/unrecognized requirement IDs, and executes a mandatory checker pass (`confirmReadyVerdict`) before any `"Ready"` verdict can be presented.

## 7. Voice Input & Output Privacy (Browser Web Speech API)
- Sarkari Form Dost stores **no audio recordings and no speech transcripts** anywhere (zero database storage, zero `localStorage`/`sessionStorage`, zero server logs).
- Voice input (`SpeechRecognition`, `ur-PK`) and spoken summaries (`speechSynthesis`) use the **browser's built-in Web Speech service**. Depending on the user's browser vendor, speech recognition audio may be processed by that browser's built-in speech service.
- Microphone permission is requested **only when the user explicitly taps a microphone button** — never on page load.
- Spoken summaries **never auto-play** (user tap only) and are generated from the CNIC-free packet summary.
- Spoken choice matching (`src/lib/voiceMatch.ts`) runs **100% locally and deterministically** in browser memory, always displays what was heard, and requires user confirmation before applying any selection.
- Full tap and text fallback is always available when voice is declined or unsupported by the browser.
