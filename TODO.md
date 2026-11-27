# TODO — Sarkari Form Dost

## Completed Build Steps (Steps 1–6)

### Step 1: Scaffold + `checklists.ts` + `checklistEngine.ts` + Unit Tests
- [x] Initialize Next.js (`sarkari-form-dost`, TypeScript, App Router, Tailwind CSS, PWA manifest, `output: "standalone"`) without overwriting memory files
- [x] Configure `.gitignore`, `.env.example`, `.env.local`, Vitest, and core checklist engine + 15 unit tests

### Step 2: Home + Intake Screens
- [x] Encode verified NADRA processing days (`15 / 12 / 6` for CNIC; `7 / 1` for CRC)
- [x] Build Home + Intake screens (`ur` / `romanUr` / `en`, full RTL in Urdu, locked palette, `56–64px` buttons, sticky bottom CTA) + 7 unit tests

### Step 3: Gemini Document Scan in MOCK MODE
- [x] Build CNIC privacy masking (`src/lib/privacy.ts`), deterministic Mock Scan Engine (`src/lib/mockScanEngine.ts`), server scan stub (`src/lib/scanService.ts` + `POST /api/scan`), `ScanScreen.tsx`, `AnalysisScreen.tsx`, and 9 unit tests

### Step 4: Verdict + Checker Pass, My Packet, WhatsApp Share
- [x] Build `guidance.ts`, `verdictService.ts`, `packetBuilder.ts`, `ReadyScoreRing.tsx`, `VerdictScreen.tsx`, `MyPacketScreen.tsx`, A4 print stylesheet, and 6 unit tests

### Step 5: Urdu Voice In/Out + Language Toggle
- [x] Build deterministic local voice keyword matcher (`src/lib/voiceMatch.ts`), CNIC-free TTS summary builder (`src/lib/speechService.ts`), `VoiceChoiceControl.tsx`, `VoiceListenBar.tsx`, `SECURITY.md` voice privacy section, i18n/a11y pass, and 10 unit tests

### Step 6: Cloud Run Prep (No Deploy)
- [x] Create 2-stage non-root `Dockerfile` (`node:22-alpine`, `PORT` + `HOSTNAME="0.0.0.0"`) and `.dockerignore`
- [x] Create judge-facing `README.md` and honest-status `CREDITS.md`
- [x] Add static Cloud Run prep verification tests (`src/lib/__tests__/step6CloudRunPrep.test.ts` — `51/51` total tests passing) and run final `npm test`, `npm run typecheck`, `npm run build`
- [x] Update `PROJECT_STATE.md` and `TODO.md`

---

## Remaining Before Submission (Deadline: 4 Dec 2026, 11:59 PM PKT)
- [ ] **Register for Buildathon by 1 Dec 2026**
- [ ] **Verify Official Checklists**: Verify the First CNIC (`first-cnic-18`) and Birth Certificate + B-Form (`birth-cert-bform` Stage 1 UC & Stage 2 NADRA) document lists, Stage 1 UC fee/days, and Domicile processing days against official sources, then update `verificationStatus` in `src/lib/checklists.ts`
- [ ] **Activate GDG Credits & Switch On Live Gemini**: Provision server-side `GEMINI_API_KEY`, enable live multimodal scan + Urdu summary behind `GEMINI_ENABLED=true` (keeping Mock Mode fallback), and fill in `CREDITS.md`
- [x] **Verify Local Docker Build & Smoke Test (`2026-11-26`)**: Built `sarkari-form-dost:latest`, verified `HTTP 200` app markup & `0.0.0.0:8080` startup logs, and removed `sfd-smoke`
- [ ] **Deploy to Google Cloud Run** (only after credits are active and owner explicitly approves deployment) and fill in the service URL in `CREDITS.md`
- [ ] **Run Final End-to-End Test** on the live Cloud Run URL across mobile/desktop, Urdu RTL & English LTR, voice in/out, WhatsApp share, and A4 print before 4 Dec 2026, 11:59 PM PKT
