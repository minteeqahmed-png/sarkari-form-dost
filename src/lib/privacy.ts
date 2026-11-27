/**
 * Privacy helpers enforcing the non-negotiable CNIC masking & share-text rules:
 * - Full 13-digit CNIC numbers are NEVER stored, returned, or logged.
 * - On Scan/Analysis screens, CNICs are masked to last 4 digits only.
 * - On My Packet and WhatsApp share text, NO CNIC numbers at all (not even masked ones) may appear.
 */

const FORMATTED_CNIC_REGEX = /\b\d{5}-\d{7}-\d\b/g;
const RAW_13_DIGIT_CNIC_REGEX = /\b\d{13}\b/g;

/**
 * Matches masked CNIC patterns such as "*****-****567-1" or "*********5671".
 */
const MASKED_FORMATTED_CNIC_REGEX = /\*{5}-\*{4}\d{3}-\d\b/;
const MASKED_RAW_CNIC_REGEX = /\*{5,}\d{4}\b/;

/**
 * Masks a CNIC string so that ONLY the last 4 digits remain visible.
 */
export function maskCnic(input: string): string {
  const digitsOnly = input.replace(/\D/g, "");
  if (digitsOnly.length < 4) {
    return "****";
  }

  const last4 = digitsOnly.slice(-4);

  if (digitsOnly.length === 13 && input.includes("-")) {
    return `*****-****${last4.slice(0, 3)}-${last4.slice(3)}`;
  }

  const maskedPrefixLength = Math.max(digitsOnly.length - 4, 5);
  return `${"*".repeat(maskedPrefixLength)}${last4}`;
}

/**
 * Scrubs any accidental 13-digit CNIC occurrences inside free-form text.
 */
export function sanitizeTextForCnic(text: string): string {
  return text
    .replace(FORMATTED_CNIC_REGEX, (match) => maskCnic(match))
    .replace(RAW_13_DIGIT_CNIC_REGEX, (match) => maskCnic(match));
}

/**
 * Checks whether any unmasked 13-digit CNIC exists in text.
 */
export function containsUnmaskedCnic(text: string): boolean {
  return /\b\d{5}-\d{7}-\d\b/.test(text) || /\b\d{13}\b/.test(text);
}

/**
 * Checks whether any masked CNIC pattern (e.g. *****-****567-1 or *********5671) exists in text.
 */
export function containsMaskedCnic(text: string): boolean {
  return (
    MASKED_FORMATTED_CNIC_REGEX.test(text) || MASKED_RAW_CNIC_REGEX.test(text)
  );
}

/**
 * Checks whether ANY CNIC pattern (either unmasked or masked) exists in text.
 * Used to guarantee My Packet and WhatsApp share text are 100% free of CNIC patterns.
 */
export function containsAnyCnicPattern(text: string): boolean {
  return containsUnmaskedCnic(text) || containsMaskedCnic(text);
}

/**
 * Removes both unmasked and masked CNIC patterns completely from share/packet text.
 */
export function stripAllCnicPatterns(text: string): string {
  return text
    .replace(FORMATTED_CNIC_REGEX, "")
    .replace(RAW_13_DIGIT_CNIC_REGEX, "")
    .replace(/\*{5}-\*{4}\d{3}-\d\b/g, "")
    .replace(/\*{5,}\d{4}\b/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}
