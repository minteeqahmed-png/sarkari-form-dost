"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnalysisScreen } from "@/components/AnalysisScreen";
import { AppHeader } from "@/components/AppHeader";
import {
  CookieBanner,
  type CookieConsentChoice,
  readConsentCookie,
  writeConsentCookie,
} from "@/components/CookieBanner";
import { HomeScreen } from "@/components/HomeScreen";
import { IntakeScreen } from "@/components/IntakeScreen";
import { MyPacketScreen } from "@/components/MyPacketScreen";
import {
  type InMemoryPhotoPreview,
  ScanScreen,
} from "@/components/ScanScreen";
import { VerdictScreen } from "@/components/VerdictScreen";
import { UI_STRINGS, isRtlLocale, t } from "@/lib/i18n";
import { createInitialIntakeState } from "@/lib/intake";
import {
  DEFAULT_REFERENCE_DATE,
  buildCleanSampleInputsForService,
  buildDomicileCleanPresetInputs,
  buildDomicileFlawedPresetInputs,
  extractionsToEvidence,
  runMockScanAnalysis,
} from "@/lib/mockScanEngine";
import { buildMyPacketModel } from "@/lib/packetBuilder";
import { buildSpokenPacketSummary } from "@/lib/speechService";
import type {
  EvidenceStatus,
  IntakeStateByService,
  Locale,
  SampleVariantId,
  ScanAnalysisResult,
  ScanItemInput,
  ScreenId,
  ServiceId,
} from "@/lib/types";
import { buildVerdictScreenModel } from "@/lib/verdictService";

export default function SarkariFormDostApp() {
  const [locale, setLocale] = useState<Locale>("ur");
  const [screen, setScreen] = useState<ScreenId>("home");
  const [selectedServiceId, setSelectedServiceId] =
    useState<ServiceId>("punjab-domicile");
  const [intakeState, setIntakeState] = useState<IntakeStateByService>(() =>
    createInitialIntakeState()
  );

  // In-memory scan & review state (never persisted, never uploaded in mock mode)
  const [activeScanItemIndex, setActiveScanItemIndex] = useState(0);
  const [scanInputs, setScanInputs] = useState<Record<string, ScanItemInput>>(
    {}
  );
  const [photoPreviews, setPhotoPreviews] = useState<
    Record<string, InMemoryPhotoPreview>
  >({});
  const photoPreviewsRef = useRef(photoPreviews);
  photoPreviewsRef.current = photoPreviews;

  const [analysisResult, setAnalysisResult] =
    useState<ScanAnalysisResult | null>(null);
  const [manualStatusOverrides, setManualStatusOverrides] = useState<
    Record<string, EvidenceStatus>
  >({});
  const [manualConfirmedValues, setManualConfirmedValues] = useState<
    Record<string, string>
  >({});
  const [generatedDate, setGeneratedDate] = useState<string>(
    DEFAULT_REFERENCE_DATE
  );
  const [showCookieBanner, setShowCookieBanner] = useState(false);

  const rtl = isRtlLocale(locale);

  useEffect(() => {
    setGeneratedDate(new Date().toLocaleDateString("en-CA"));
    if (!readConsentCookie()) {
      setShowCookieBanner(true);
    }
  }, []);

  function handleCookieChoice(choice: CookieConsentChoice) {
    writeConsentCookie(choice);
    setShowCookieBanner(false);
  }

  useEffect(() => {
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    document.documentElement.lang = locale === "ur" ? "ur" : "en";
  }, [locale, rtl]);

  // Revoke any remaining in-memory object URLs on unmount
  useEffect(() => {
    return () => {
      for (const preview of Object.values(photoPreviewsRef.current)) {
        URL.revokeObjectURL(preview.objectUrl);
      }
    };
  }, []);

  function discardPhotoPreview(itemId: string) {
    setPhotoPreviews((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      URL.revokeObjectURL(existing.objectUrl);
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }

  function clearAllSessionScanState() {
    for (const preview of Object.values(photoPreviewsRef.current)) {
      URL.revokeObjectURL(preview.objectUrl);
    }
    setPhotoPreviews({});
    setScanInputs({});
    setActiveScanItemIndex(0);
    setAnalysisResult(null);
    setManualStatusOverrides({});
    setManualConfirmedValues({});
  }

  function handleStartIntake(serviceId: ServiceId) {
    if (serviceId !== selectedServiceId) {
      clearAllSessionScanState();
    }
    setSelectedServiceId(serviceId);
    setScreen("intake");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAttachPhoto(itemId: string, file: File) {
    discardPhotoPreview(itemId);
    const objectUrl = URL.createObjectURL(file);
    setPhotoPreviews((prev) => ({
      ...prev,
      [itemId]: { objectUrl, fileName: file.name },
    }));
    setScanInputs((prev) => ({
      ...prev,
      [itemId]: { itemId, kind: "photo", fileName: file.name },
    }));
  }

  function handleRemovePhoto(itemId: string) {
    discardPhotoPreview(itemId);
    setScanInputs((prev) => {
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
  }

  function handleSelectSample(itemId: string, variant: SampleVariantId) {
    discardPhotoPreview(itemId);
    setScanInputs((prev) => ({
      ...prev,
      [itemId]: { itemId, kind: "sample", sampleVariant: variant },
    }));
  }

  function handleMarkMissing(itemId: string) {
    discardPhotoPreview(itemId);
    setScanInputs((prev) => ({
      ...prev,
      [itemId]: { itemId, kind: "missing_declared" },
    }));
  }

  function handleLoadPreset(preset: "clean" | "flawed") {
    for (const preview of Object.values(photoPreviewsRef.current)) {
      URL.revokeObjectURL(preview.objectUrl);
    }
    setPhotoPreviews({});
    setManualStatusOverrides({});
    setManualConfirmedValues({});

    const presetList =
      selectedServiceId === "punjab-domicile"
        ? preset === "flawed"
          ? buildDomicileFlawedPresetInputs()
          : buildDomicileCleanPresetInputs()
        : buildCleanSampleInputsForService(selectedServiceId);

    const nextMap: Record<string, ScanItemInput> = {};
    for (const entry of presetList) {
      nextMap[entry.itemId] = entry;
    }
    setScanInputs(nextMap);
    setActiveScanItemIndex(0);
  }

  function handleRunAnalysis() {
    const inputsArray = Object.values(scanInputs);
    const result = runMockScanAnalysis(selectedServiceId, inputsArray);
    setAnalysisResult(result);
    setManualStatusOverrides({});
    setManualConfirmedValues({});
    setScreen("analysis");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const reviewedEvidence = useMemo(() => {
    if (!analysisResult) return [];
    return extractionsToEvidence(
      analysisResult.extractions,
      manualStatusOverrides
    );
  }, [analysisResult, manualStatusOverrides]);

  // Mandatory evaluateChecklist + confirmReadyVerdict pipeline for Verdict & My Packet
  const verdictModel = useMemo(() => {
    return buildVerdictScreenModel(selectedServiceId, reviewedEvidence);
  }, [selectedServiceId, reviewedEvidence]);

  const packetModel = useMemo(() => {
    return buildMyPacketModel({
      verdictModel,
      intakeState,
      generatedDate,
    });
  }, [verdictModel, intakeState, generatedDate]);

  const spokenSummaryText = useMemo(() => {
    return buildSpokenPacketSummary(packetModel, locale);
  }, [packetModel, locale]);

  const cookieBannerNode = showCookieBanner ? (
    <CookieBanner locale={locale} onChoose={handleCookieChoice} />
  ) : null;

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      lang={locale === "ur" ? "ur" : "en"}
      className="desktop-stage min-h-screen w-full"
    >
      <div className="app-frame mx-auto flex min-h-screen w-full flex-col bg-[#FAF6EF] text-[#0B3D24]">
        <div className="no-print">
          <AppHeader
            locale={locale}
            onChangeLocale={setLocale}
            showHomeShortcut={screen !== "home"}
            onGoHome={() => {
              setScreen("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            currentScreen={screen}
            hasAnalysisResult={Boolean(analysisResult)}
            onSelectScreen={(next) => {
              setScreen(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>

        {screen === "home" && (
          <HomeScreen
            locale={locale}
            selectedServiceId={selectedServiceId}
            onSelectService={setSelectedServiceId}
            onStartIntake={handleStartIntake}
            cookieBanner={cookieBannerNode}
          />
        )}

        {screen === "intake" && (
          <IntakeScreen
            locale={locale}
            serviceId={selectedServiceId}
            intakeState={intakeState}
            onUpdateDomicile={(patch) =>
              setIntakeState((prev) => ({
                ...prev,
                "punjab-domicile": { ...prev["punjab-domicile"], ...patch },
              }))
            }
            onUpdateFirstCnic={(patch) =>
              setIntakeState((prev) => ({
                ...prev,
                "first-cnic-18": { ...prev["first-cnic-18"], ...patch },
              }))
            }
            onUpdateBirthBForm={(patch) =>
              setIntakeState((prev) => ({
                ...prev,
                "birth-cert-bform": { ...prev["birth-cert-bform"], ...patch },
              }))
            }
            onBackToHome={() => setScreen("home")}
            onContinueToScan={() => {
              setScreen("scan");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            cookieBanner={cookieBannerNode}
          />
        )}

        {screen === "scan" && (
          <ScanScreen
            locale={locale}
            serviceId={selectedServiceId}
            activeItemIndex={activeScanItemIndex}
            scanInputs={scanInputs}
            photoPreviews={photoPreviews}
            onChangeActiveItemIndex={setActiveScanItemIndex}
            onAttachPhoto={handleAttachPhoto}
            onRemovePhoto={handleRemovePhoto}
            onSelectSample={handleSelectSample}
            onMarkMissing={handleMarkMissing}
            onLoadPreset={handleLoadPreset}
            onBackToIntake={() => setScreen("intake")}
            onRunAnalysis={handleRunAnalysis}
            cookieBanner={cookieBannerNode}
          />
        )}

        {screen === "analysis" && analysisResult && (
          <AnalysisScreen
            locale={locale}
            serviceId={selectedServiceId}
            analysisResult={analysisResult}
            manualStatusOverrides={manualStatusOverrides}
            manualConfirmedValues={manualConfirmedValues}
            onOverrideStatus={(itemId, status) =>
              setManualStatusOverrides((prev) => ({ ...prev, [itemId]: status }))
            }
            onManualConfirmValue={(itemId, value) =>
              setManualConfirmedValues((prev) => ({ ...prev, [itemId]: value }))
            }
            onRetakeItem={(idx) => {
              setActiveScanItemIndex(idx);
              setScreen("scan");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onBackToScan={() => setScreen("scan")}
            onProceedToVerdictHandoff={() => {
              setScreen("verdict");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            cookieBanner={cookieBannerNode}
          />
        )}

        {screen === "verdict" && (
          <VerdictScreen
            locale={locale}
            verdictModel={verdictModel}
            spokenSummaryText={spokenSummaryText}
            onBackToAnalysis={() => setScreen("analysis")}
            onOpenMyPacket={() => {
              setScreen("packet");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            cookieBanner={cookieBannerNode}
          />
        )}

        {screen === "packet" && (
          <MyPacketScreen
            locale={locale}
            packet={packetModel}
            spokenSummaryText={spokenSummaryText}
            onBackToVerdict={() => setScreen("verdict")}
            onStartNewCheck={() => {
              clearAllSessionScanState();
              setIntakeState(createInitialIntakeState());
              setScreen("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            cookieBanner={cookieBannerNode}
          />
        )}

        {/* Desktop Source & Guide Disclaimer Footer (>= 1024px) */}
        <footer className="no-print mt-auto hidden border-t border-[#0B3D24]/10 bg-[#DFF5EA]/45 py-6 lg:block">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-8">
            <div>
              <p
                className={`text-sm font-bold text-[#0B3D24] ${
                  locale === "ur" ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.homeSourceStrip, locale)}
              </p>
              <p
                className={`mt-0.5 text-xs text-[#0B3D24]/75 ${
                  locale === "ur" ? "urdu-body" : "font-sans"
                }`}
              >
                {t(UI_STRINGS.localStatePrivacyNote, locale)}
              </p>
            </div>
            <div className="max-w-xl rounded-xl border border-[#FFB231]/55 bg-[#FFB231]/15 px-4 py-2 text-xs text-[#0B3D24]">
              <strong className={locale === "ur" ? "urdu-body" : "font-sans"}>
                {t(UI_STRINGS.disclaimerTitle, locale)}:
              </strong>{" "}
              <span className={locale === "ur" ? "urdu-reading" : "font-sans"}>
                {t(UI_STRINGS.disclaimerBody, locale)}
              </span>
            </div>
          </div>
        </footer>

        {/* Desktop Floating Cookie Notice (>= 1024px) */}
        {cookieBannerNode && (
          <div className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-50 hidden px-8 lg:block">
            <div className="pointer-events-auto mx-auto max-w-2xl">
              {cookieBannerNode}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
