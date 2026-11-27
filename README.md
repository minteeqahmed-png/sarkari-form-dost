# Sarkari Form Dost — سرکاری فارم دوست

> **"Daftar jaane se pehle, ghar baithe check karo."**  
> A voice-first Urdu pre-flight document readiness guide for government services in Punjab, Pakistan.  
> **DevFest Pakistan 2026 Buildathon** · Theme: *Agents of Change*

---

## 1. The Problem

Across Punjab, citizens routinely lose entire workdays, transport fare, and repeat trips to **e-Khidmat Centres**, **Union Councils**, and **NADRA Registration Centres** because of preventable paperwork issues discovered at the counter:
- A missing **Rs 300 stamp-paper affidavit**
- An **expired parent/guardian CNIC**
- A subtle **name-spelling mismatch** between a school certificate and CNIC (`"Muhammad Bilal Ahmed"` vs `"Mohammad Belal Ahmad"`)
- Applying for a **NADRA B-Form (CRC)** before getting the **Union Council computerized birth certificate** first

**Sarkari Form Dost** gives families a structured pre-flight check *at home* before travelling to the office.  
> **Important Boundary:** Sarkari Form Dost is an informational guide only — not a government portal and not an open-ended Q&A chatbot. It never submits applications to government websites and never asks for OTPs, passwords, payments, or real CNICs as test data.

---

## 2. Locked Scope — 3 Punjab Services

1. **Punjab Domicile Certificate** (`punjab-domicile`)
   - **7 verified required documents** (`dastak.punjab.gov.pk`, checked 24 Nov 2026)
   - Verified Dastak fee (`Varies` + `PKR 19` platform fee) alongside clearly labelled `Reported` cabinet fee news (`Rs 550` breakdown)
2. **First CNIC at Age 18** (`first-cnic-18`)
   - Distinguishes **Plain CNIC** (Normal `Rs 0` — free) vs **Smart NIC** (`Rs 750 / 1,500 / 2,500`) with verified NADRA processing days (`15 / 12 / 6 days`)
3. **Birth Certificate + B-Form (CRC)** (`birth-cert-bform`)
   - Enforces the mandatory two-stage sequence: **Stage 1: Union Council Birth Certificate** first → **Stage 2: NADRA B-Form (CRC)** second (`Rs 50` Normal / `7 days`, `Rs 500` Executive / `1 day`)

---

## 3. How the Agent Works (Core Architecture Rule)

| Layer | Responsibility | Can Decide Verdict or Invent Rules? |
| --- | --- | --- |
| **`src/lib/checklists.ts`** | Immutable ground-truth checklists, fees, processing days, sources, and `verificationStatus` (`"verified" \| "reported" \| "unverified"`) | Ground truth |
| **`src/lib/checklistEngine.ts`** | Deterministic readiness engine (`evaluateChecklist`) + mandatory fail-closed checker pass (`confirmReadyVerdict`) | **Sole authority** |
| **Server-Side Gemini Interface (`src/lib/scanService.ts` + `/api/scan`)** | Restricted to 3 jobs when enabled: (1) intake understanding, (2) document classification/extraction & cross-check flagging, (3) plain spoken-Urdu explanation | **Never** — cannot add, remove, or invent requirements |

- **Ready Score Math**: `Ready Score = ready items / VERIFIED required items only`. `Reported` and `Unverified` items are shown transparently with badges and are strictly excluded from the score.
- **Honest Unverified State**: When a service's document list has zero verified items (`NO_VERIFIED_REQUIREMENTS`), the app hides the Ready Score ring and verdict banner rather than guessing.
- **Mandatory Checker Pass**: Before any `Ready` verdict is rendered, `confirmReadyVerdict` re-runs the deterministic engine from scratch and fails closed (`Not Ready`) on any discrepancy or unrecognized requirement ID.

---

## 4. Features Built

- **6-Screen Guided Flow**: `Home` → `Intake` → `Document Scan` → `Analysis & Review` → `Verdict` → `My Packet`
- **Mock-Mode Document Scan (Default, Zero Cloud Required)**:
  - One-by-one item check with camera/photo preview (in memory only), clearly marked fake **`SAMPLE`** documents, and `"I don't have this"`
  - Cross-document **name-spelling mismatch** detection showing both spellings side by side
  - **Past-expiry detection** and **low-confidence (`< 75%`) guardrail** (never guesses unreadable values; offers re-take or manual confirmation)
  - 5-step visible **Agent Working Timeline** + full manual status review/override
- **Verdict & My Packet**:
  - SVG **Ready Score Ring** + `✓ Present` / `✗ Missing` / `! Mismatch` / `! Expired` / `! Unreadable` cards (symbol + label + high-contrast color, never color alone)
  - Per-item **Guidance** fix-it instructions
  - **WhatsApp Share (`wa.me`)** pre-filled in the active language with **zero CNIC numbers** (not even masked ones)
  - **Printable A4 Checklist** (`@media print`) in crisp black-and-white with empty physical tick boxes (`☐`)
- **Urdu Voice In/Out + Trilingual UI**:
  - Browser Web Speech API (`SpeechRecognition`, `ur-PK`) on Home and Intake with deterministic local keyword matching (`src/lib/voiceMatch.ts`) and mandatory user confirmation before applying
  - **Listen (`سن کر دیکھیں`) / Stop** (`speechSynthesis`, `ur-PK` preferred) on Verdict and My Packet — never auto-plays
  - Instant language toggle across **Urdu (`اردو`, RTL)**, **Roman Urdu (LTR)**, and **English (LTR)** without losing state

---

## 5. Tech Stack

- **Framework**: Next.js 15 (TypeScript, App Router, `output: "standalone"`), React 19, Tailwind CSS v4, PWA manifest
- **Typography**: `Noto Nastaliq Urdu` (headings), `Noto Sans Arabic` (Urdu UI/body), `Inter` (English/Roman Urdu & tabular numerals)
- **Voice**: Browser Web Speech API (`SpeechRecognition` + `speechSynthesis`) with full tap/text fallback
- **AI Integration**: Server-side Gemini API interface (`POST /api/scan`), defaulting to deterministic Mock Mode
- **Testing**: Vitest (`47` unit tests across 5 suites)
- **Deployment Target**: Google Cloud Run (multi-stage non-root `node:22-alpine` `Dockerfile`)

---

## 6. Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template (Mock Mode works out of the box)
cp .env.example .env.local

# 3. Start local development server (http://localhost:3000)
npm run dev

# 4. Run unit test suite, TypeScript check, and production build
npm test
npm run typecheck
npm run build
```

### Environment Variables (`.env.local` — Server-Side Only)

| Variable | Default | Scope | Purpose |
| --- | --- | --- | --- |
| `GEMINI_ENABLED` | `false` | Server-only | Keeps deterministic Mock Mode active with zero network calls when `false` |
| `GEMINI_API_KEY` | `PLACEHOLDER_NOT_SET` | Server-only | Server-side Gemini API key (never prefixed with `NEXT_PUBLIC_`, never logged, never committed) |

---

## 7. Privacy & Safety Guarantees

- **Zero Image Storage**: User-selected photos stay strictly in browser memory (`URL.createObjectURL`) for preview and are revoked immediately on **"Remove Photo"** or session exit. Nothing is written to disk, databases, `localStorage`, or logs.
- **CNIC Masking & Zero-CNIC Sharing**: Full 13-digit CNICs are never stored or logged. Diagnostic previews mask all but the last 4 digits (`*****-****419-7`), and **My Packet**, **WhatsApp share links**, and **spoken summaries** strip all CNIC patterns completely (neither raw nor masked).
- **No Personal Data Database**: All intake and review state lives in transient React state only.
- **Voice Privacy**: Uses the browser's built-in Web Speech service only when the user taps the mic/listen button; stores zero audio and zero transcripts.

---

## 8. 2-Minute Judge Demo Script (Flawed-Packet Scenario)

1. **Home (`اردو` RTL → Toggle Language)**: Observe Dost's greeting, the Guide-Only disclaimer, and the 3 Punjab service cards. Tap **Punjab Domicile Certificate** (or tap the mic button, say *"پنجاب ڈومیسائل"* / *"Domicile"*, and confirm).
2. **Intake**: Pick **`Lahore / لاہور`** and **`For Myself / اپنے لیے`**, then tap **Continue to Document Scan**.
3. **Document Scan (Mock Mode)**: Under **Demo SAMPLE Presets**, tap **`Scenario (b): Flawed SAMPLE Packet (3 Planted Issues)`**, then tap **Run Document Analysis & Cross-Check**.
4. **Analysis & Review**: Watch the 5-step **Agent Working Timeline** complete and inspect the **3 planted issues**:
   - `✗ Missing`: **Affidavit of Rs 300**
   - `! Expired`: **Father CNIC** (`*****-****882-3`, expired `2024-05-15`)
   - `! Mismatch`: **Recent Education Certificate** (`"Mohammad Belal Ahmad"` vs `"Muhammad Bilal Ahmed"` on primary ID)
5. **Verdict**: Tap **View Readiness Verdict** to verify:
   - **`! Not Ready`** banner + **`4/7 (57%)` Ready Score Ring** + **Checker Pass Confirmed** badge
   - Three **Guidance** fix-it lines (`Get a Rs 300 affidavit on stamp paper before you go`, `Renew this CNIC at NADRA first`, and `The names on your documents must match — correction is done by the office that issued the document`)
   - Tap **Listen (`سن کر دیکھیں`)** to hear the spoken summary, and **Stop** to cancel.
6. **My Packet**: Tap **Open My Packet** to test the **zero-CNIC WhatsApp share link** and **Print Checklist (A4)** black-and-white tick-box sheet.

---

## 9. Google Cloud Run Deployment (Prepared — Do Not Run Yet)

> **IMPORTANT:** Run the commands below **ONLY** when Google Cloud credits are active, a real GCP project is configured, and the project owner explicitly instructs to deploy.

```bash
# 1. Build container locally (optional smoke check)
docker build -t sarkari-form-dost:local .

# 2. Deploy to Google Cloud Run (ONLY when credits are active & owner approves)
gcloud run deploy sarkari-form-dost \
  --source . \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --set-env-vars="GEMINI_ENABLED=false"
# When live Gemini API key is provisioned via Secret Manager:
# --set-env-vars="GEMINI_ENABLED=true" --set-secrets="GEMINI_API_KEY=gemini-api-key:latest"
```
