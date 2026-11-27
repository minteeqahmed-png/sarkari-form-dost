# CREDITS — Sarkari Form Dost (DevFest Pakistan 2026 Buildathon)

> **Honest Status Policy:** This file records only verified, factual status as of **26 Nov 2026**. No redemption URLs, GCP project IDs, billing accounts, or deployment proofs are fabricated. Blank fields below are reserved to be filled in once GDG community credits arrive.

---

## 1. Google Antigravity

- **Build Role**: Used to design, scaffold, implement, and test **Sarkari Form Dost** across all 6 locked build steps (ground-truth checklist engine, trilingual RTL/LTR UI, Mock-Mode document scan & cross-check pipeline, Verdict checker pass, My Packet, WhatsApp/A4 print views, Web Speech `ur-PK` voice controls, and `47` automated unit tests).
- **Google Cloud / Buildathon Credits Status**: **PENDING — credits being arranged by the GDG community**
- **Fields to Complete When Credits Arrive**:
  - Credit Allocation / Coupon Reference: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Activated Date: `[TO BE FILLED WHEN CREDITS ARRIVE]`

---

## 2. Gemini API

- **Integration Status Today**: Server-side scan interface (`src/lib/scanService.ts`) and Next.js Route Handler (`src/app/api/scan/route.ts`) are implemented behind `GEMINI_ENABLED` (default `false`) and `GEMINI_API_KEY` (`.env.local` placeholder only). Deterministic Mock Mode runs end-to-end with zero API key and zero outbound network calls.
- **Live Gemini Mode Status**: **PENDING — credits being arranged by the GDG community** (live API key not yet provisioned)
- **Fields to Complete When Credits Arrive**:
  - Google AI Studio / Vertex Project Reference: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Model ID Used in Live Mode: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Live Switch-On & End-to-End Verification Date: `[TO BE FILLED WHEN CREDITS ARRIVE]`

---

## 3. Google Cloud Run

- **Preparation Status Today**: Multi-stage `Dockerfile` (pinned `node:22-alpine`, Next.js `output: "standalone"`, non-root `nextjs` user, `HOSTNAME="0.0.0.0"`, dynamic `$PORT` binding) and `.dockerignore` are prepared at the repository root. **No Cloud Run deployment has been executed.**
- **Deployment & Cloud Credits Status**: **PENDING — credits being arranged by the GDG community**
- **Fields to Complete When Credits Arrive**:
  - GCP Project ID: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Cloud Run Region: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Deployed Cloud Run Service URL: `[TO BE FILLED WHEN CREDITS ARRIVE]`
  - Deployment Verification Date: `[TO BE FILLED WHEN CREDITS ARRIVE]`
