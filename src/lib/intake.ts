import { CHECKLISTS } from "./checklists";
import { PUNJAB_DISTRICTS } from "./punjabDistricts";
import type {
  CnicCardType,
  FeeOption,
  IntakeStateByService,
  ServiceId,
} from "./types";

export interface DocumentVerificationCounts {
  /** Strictly required && verificationStatus === "verified". */
  readonly verifiedRequired: number;
  /** Items marked verificationStatus === "reported" (excluded from Ready Score). */
  readonly reported: number;
  /** Items marked verificationStatus === "unverified" (excluded from Ready Score). */
  readonly unverified: number;
}

/**
 * Computes document counts for Home and Intake cards.
 * "verifiedRequired" counts ONLY verified required items per locked rule.
 */
export function getDocumentCounts(
  serviceId: ServiceId
): DocumentVerificationCounts {
  const service = CHECKLISTS[serviceId];
  let verifiedRequired = 0;
  let reported = 0;
  let unverified = 0;

  for (const item of service.items) {
    if (item.verificationStatus === "verified" && item.required) {
      verifiedRequired += 1;
    } else if (item.verificationStatus === "reported") {
      reported += 1;
    } else if (item.verificationStatus === "unverified") {
      unverified += 1;
    }
  }

  return { verifiedRequired, reported, unverified };
}

export function createInitialIntakeState(): IntakeStateByService {
  return {
    "punjab-domicile": {
      district: "",
      applicantRelation: null,
    },
    "first-cnic-18": {
      cardType: null,
      hasBForm: null,
    },
    "birth-cert-bform": {
      currentStage: null,
    },
  };
}

export function isValidPunjabDistrictId(districtId: string): boolean {
  return PUNJAB_DISTRICTS.some((district) => district.id === districtId);
}

export function isIntakeComplete(
  serviceId: ServiceId,
  intakeState: IntakeStateByService
): boolean {
  switch (serviceId) {
    case "punjab-domicile": {
      const answers = intakeState["punjab-domicile"];
      return (
        isValidPunjabDistrictId(answers.district) &&
        (answers.applicantRelation === "self" ||
          answers.applicantRelation === "family_member")
      );
    }
    case "first-cnic-18": {
      const answers = intakeState["first-cnic-18"];
      return (
        (answers.cardType === "plain" || answers.cardType === "smart") &&
        (answers.hasBForm === "yes" || answers.hasBForm === "no")
      );
    }
    case "birth-cert-bform": {
      const answers = intakeState["birth-cert-bform"];
      return answers.currentStage === 1 || answers.currentStage === 2;
    }
  }
}

export function getCnicFeesByCardType(
  cardType: CnicCardType
): readonly FeeOption[] {
  return CHECKLISTS["first-cnic-18"].fees.filter(
    (fee) => fee.cardType === cardType
  );
}
