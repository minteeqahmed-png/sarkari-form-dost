# PROJECT_STATE — Sarkari Form Dost

- **Project**: Sarkari Form Dost — DevFest Pakistan 2026 Buildathon Entry
- **Theme**: Agents of Change
- **Submission Deadline**: 4 Dec 2026, 11:59 PM PKT
- **Positioning Line**: `"Daftar jaane se pehle, ghar baithe check karo."`
- **Nature**: Voice-first Urdu pre-flight check guide for Punjab government documents. Not a general Q&A chatbot; never submits applications to any government site.

## Current Status
- **Phase**: **All 6 Build Steps Complete (Steps 1–6)** — Stopped at Step 6 Checkpoint. **No Cloud Run deployment executed** (awaiting GDG credits and explicit owner instruction).
- **Package Name**: `sarkari-form-dost` (workspace folder `e:\Google AI Buildathon`).
- **Environment Observed**:
  - OS: Windows
  - Node.js: `v24.22.1`, npm: `11.19.1`, git: `2.55.0.windows.3`
  - Docker: `Docker version 29.8.1` — **local Docker build & smoke test verified on `2026-11-26`** (image `sarkari-form-dost:latest`, ID `4af23d70817a`, `657.1s` cold build, `79.2 MB` compressed content / `326 MB` disk; standalone server booted in `595ms` bound to `0.0.0.0:8080`, returned `HTTP 200` with `27,214` bytes of app HTML markup, and container `sfd-smoke` removed cleanly).
  - Stack installed: Next.js `15.5.29` (App Router, TypeScript, `output: "standalone"`), React `19`, Tailwind CSS `v4`, Vitest `3.2.7`.

## Credits & Cloud Status
- Google Cloud credits: **PENDING — credits being arranged by the GDG community** (recorded honestly in `CREDITS.md` with blank fields reserved for arrival).
- Steps 1–6 ran with **zero cloud usage** and **zero outbound network calls** from our app.
- `.env.local` contains `GEMINI_ENABLED=false` and `GEMINI_API_KEY=PLACEHOLDER_NOT_SET` (gitignored via `.gitignore` and excluded via `.dockerignore`).
- Deployment target: Google Cloud Run (`Dockerfile` + `.dockerignore` ready; **not deployed**).

## Build Progress

| Step | Scope | Status |
| --- | --- | --- |
| Step 1 | Scaffold + `src/lib/checklists.ts` + `src/lib/checklistEngine.ts` + unit tests | Completed |
| Step 2 | Home + Intake screens + verified NADRA processing days | Completed |
| Step 3 | Document Scan + Analysis in MOCK MODE (`SAMPLE` fixtures, `/api/scan` stub, CNIC masking) | Completed |
| Step 4 | Verdict + checker pass, My Packet, WhatsApp share, A4 printable view | Completed |
| Step 5 | Urdu voice in/out (`ur-PK`) + trilingual & RTL/LTR parity audit + accessibility pass | Completed |
| Step 6 | Cloud Run prep (`Dockerfile`, `.dockerignore`, `README.md`, `CREDITS.md`, no deploy) | Completed |

## Data Verification Ledger

### Verified (`verificationStatus: "verified"`)
- **Punjab Domicile Documents** (`dastak.punjab.gov.pk`, checked `2026-11-24`) — 7 required items.
- **Punjab Domicile Fee** (`dastak.punjab.gov.pk`, checked `2026-11-24`): Service fee `"Varies"` + Platform fee `PKR 19`.
- **NADRA New Plain CNIC Fees & Processing Days** (`nadra.gov.pk/feeStructure`, verified `2026-11-27`): Normal `Rs 0` (`15 days`) / Urgent `Rs 1,150` (`12 days`) / Executive `Rs 2,150` (`6 days`).
- **NADRA Smart NIC Fees & Processing Days** (`nadra.gov.pk/feeStructure`, verified `2026-11-27`): Normal `Rs 750` (`31 days`) / Urgent `Rs 1,500` (`23 days`) / Executive `Rs 2,500` (`9 days`).
- **NADRA CRC (B-Form) Fees & Processing Days** (`nadra.gov.pk/feeStructure`, verified `2026-11-27`): Normal `Rs 50` (`7 days`) / Executive `Rs 500` (`1 day`), delivery within Pakistan `Rs 165`, validity until age `3`, `10`, or `18`.

### Reported (`verificationStatus: "reported"` — NEVER `"verified"`, excluded from Ready Score)
- **Punjab Domicile Cabinet-Approved Total Fee**: `Rs 550` (`Rs 200` base + `Rs 300` e-affidavit + `Rs 50` PITB), per TechJuice, ProPakistani, Pakistan Observer (`2026-04`).
- **First CNIC at age 18 (3 items)** (`nadra.gov.pk/pakIdentityFaqs` + secondary guidance, checked `2026-11-27` — direct NADRA detail page pending browser verification): (`1`) NADRA B-Form (CRC) OR Computerised Birth Certificate (CRMS), (`2`) Valid CNIC of parent or blood relative, (`3`) In-person biometric auth by parent or 18+ sibling at NADRA centre (attestation fallback if unavailable; Pak ID app is start-only).
- **Birth Certificate + B-Form (5 items)** (checked `2026-11-27`): Stage 1 Punjab LG&CD procedure (`bc-hospital-slip`, `bc-parents-cnic`, `bc-uc-form`); Stage 2 NADRA CRC (`bform-uc-birth-cert`, applying parent/guardian `bform-parents-cnic`).

### Unverified (`verificationStatus: "unverified"`, `source: "to be verified"`, excluded from Ready Score)
- **Punjab Domicile**: `processingDays` and `office`.
- **First CNIC at age 18**: `office`.
- **Birth Certificate + B-Form**: `office`, Stage 1 Union Council `processingDays`, Stage 1 fee (`uc-birth-cert-fee` — official sources conflict: Punjab LG&CD page `Rs 100` vs Punjab Birth & Death Registration Rules 2025 free `<=7` yrs / `Rs 200` `>7` yrs), and conditional `bform-marriage-cert` (only if parents' marriage is not yet on NADRA record).

## Remaining Before Submission (Deadline: 4 Dec 2026, 11:59 PM PKT)
1. **Buildathon Registration (by 1 Dec 2026)**: Confirm team/project registration before the 1 Dec cutoff.
2. **Official Source Verification of Unverified Lists**: Verify the First CNIC (`first-cnic-18`) and Birth Certificate + B-Form (`birth-cert-bform` Stage 1 Union Council & Stage 2 NADRA) document checklists, Stage 1 UC fee/days, and Domicile processing days against official NADRA / Punjab LG&CD / Dastak sources, then flip confirmed items from `"unverified"` to `"verified"` in `src/lib/checklists.ts`.
3. **GDG Credits + Live Gemini Switch-On**: Once GDG community Google Cloud credits arrive, provision a server-side `GEMINI_API_KEY`, wire live multimodal extraction + plain-Urdu explanation inside `src/lib/scanService.ts` behind `GEMINI_ENABLED=true` (keeping Mock Mode fallback intact), and fill in the blank fields in `CREDITS.md`.
4. **Google Cloud Run Deployment**: Local Docker image build (`sarkari-form-dost:latest`) and smoke test are already verified (`2026-11-26`). Once funded `gcloud` project is configured and the owner gives explicit approval, deploy to Cloud Run and record the live Cloud Run URL in `CREDITS.md` and `README.md`.
5. **Final End-to-End Pre-Submission Verification**: Run the full 2-minute demo script against the deployed Cloud Run URL (testing Urdu RTL, Roman Urdu, English, `ur-PK` voice in/out, zero-CNIC WhatsApp share, and A4 print view) before 4 Dec 2026, 11:59 PM PKT.

## Final Test & Build Summary
- **Unit Tests (`npm test`)**: `51 passed / 0 failed` across 6 test suites (`checklistEngine.test.ts`: 15 + `step2Intake.test.ts`: 7 + `step3Scan.test.ts`: 9 + `step4VerdictPacket.test.ts`: 6 + `step5VoiceAndI18n.test.ts`: 10 + `step6CloudRunPrep.test.ts`: 4)
- **Typecheck (`npm run typecheck`)**: Passed (`0` errors)
- **Lint (`npm run lint`)**: Configured non-interactive `eslint.config.mjs` (`next/core-web-vitals` + `next/typescript`) and verified passing
- **UI & Runtime Hardening (`2026-11-27`)**: Added `AppHeader` Home shortcut, `suppressHydrationWarning` for extension-safe SSR hydration, local-timezone `YYYY-MM-DD` packet date, empty-items guard in `ScanScreen`, and shared status/verification/spoken-summary helpers
- **Production Build (`npm run build`)**: Passed (Next.js `15.5.29` standalone output `.next/standalone/server.js` verified)
