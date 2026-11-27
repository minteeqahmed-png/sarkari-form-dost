# DECISIONS — Sarkari Form Dost

## D-001: Locked Scope
- **Decision**: Restrict the app to Punjab only, exactly 3 services (Punjab Domicile Certificate, First CNIC at age 18, Birth Certificate + B-Form (CRC) in that fixed order), and exactly 6 screens (Home, Intake, Document Scan, Analysis, Verdict, My Packet).
- **Rationale**: Keep Buildathon delivery focused and reliable before the 4 Dec 2026 deadline. The app is a pre-flight guide only, never a general Q&A chatbot and never submits government applications. Any out-of-scope ideas go into `V2_IDEAS.md`.

## D-002: Locked Stack
- **Decision**: Use Next.js (TypeScript, App Router) + Tailwind CSS (PWA-ready), server-side-only Gemini API calls, Browser Web Speech API (`ur-PK`) with text fallback, zero personal-data database, zero image storage, and Google Cloud Run as the deployment target (deployed only when explicitly instructed).
- **Rationale**: Meets all security, zero-storage, voice-first, and Buildathon constraints.

## D-003: Deterministic Checklist Authority
- **Decision**: Ground-truth checklists live in `src/lib/checklists.ts`. A deterministic engine (`src/lib/checklistEngine.ts`) decides Ready / Not Ready strictly from checklist data. Gemini performs only 3 jobs: (1) understand spoken/typed Urdu intake, (2) classify photographed documents, extract name/dates/expiry, and flag mismatches, (3) explain the verdict in simple spoken Urdu. Before any `"Ready"` verdict is shown, a checker pass re-runs the engine to confirm it.
- **Rationale**: Prevents LLM hallucination from inventing, adding, or removing official requirements.

## D-004: Verification Tiers & Ready Score Formula
- **Decision**: Every checklist/fee item carries `verificationStatus`: `"verified" | "reported" | "unverified"`, `source`, and `verifiedDate`. `Ready Score = ready items / VERIFIED required items only`. `"reported"` and `"unverified"` items are shown labelled as such in the UI and excluded from the Ready Score. If a service has 0 verified-required items, or if any invented/unrecognized requirement ID is supplied, the engine fails closed as `not_ready`.
- **Rationale**: Preserves strict factual integrity while still surfacing reported/pending information transparently.

## D-005: Zero-Credits & Mock Mode Strategy
- **Decision**: Use a placeholder `GEMINI_API_KEY` in `.env.local`. Steps 1–2 require zero cloud usage. Step 3 document scan implements a full Mock Mode using clearly marked fake sample documents so the entire flow runs without an API key or Cloud credits.
- **Rationale**: Google Cloud credits are still being arranged; development must not block on billing or API keys.

## D-006: Privacy & Safety Boundaries
- **Decision**: Process document images strictly in memory and discard them; never store or log full CNIC numbers (mask all but last 4 digits); show a permanent guide-only disclaimer; never submit forms or ask for OTPs, passwords, or payment.
- **Rationale**: Protects citizen PII and prevents phishing-like UX patterns.

## D-007: Locked Hybrid Design System
- **Decision**: Warm cream base background, deep green `#0B3D24` for headers/trust/primary CTAs, teal gradient accents, mint `#DFF5EA` cards, amber `#FFB231` ONLY for warnings/mismatches, red ONLY for missing items. Friendly assistant `"Dost"` header on Home. Ready Score ring + per-item `✓` / `!` / `✗` symbols AND text labels (never color alone). Fonts: Noto Nastaliq Urdu (Urdu headings), Noto Sans Arabic (Urdu body/UI), Inter (English/numbers). Full RTL mirroring in Urdu mode, 56–64px thumb-friendly buttons, sticky bottom CTA, high outdoor sunlight contrast.
- **Rationale**: Ensures accessible, culturally resonant, outdoor-legible mobile UX.

## D-008: Trilingual Strategy
- **Decision**: Urdu script (`ur`) is primary, with Roman Urdu (`romanUr`) and English (`en`) toggles. Every user-facing string exists in all three variants.
- **Rationale**: Supports broad usability across Punjab citizens with varying script preferences.

## D-009: Unit Testing Framework
- **Decision**: Use Vitest with TypeScript and Vite/tsconfig path alias resolution for unit testing `src/lib/checklists.ts` and `src/lib/checklistEngine.ts` on Node v24.
- **Rationale**: Fast, zero-cloud, native ESM/TS execution without Jest/Babel friction in Next.js App Router projects.
