import type { PartnerDocumentRecord } from '../../types/partnerHub';

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const SAFE_RELATIVE_ASSET_RE = /^\/assets\/[A-Za-z0-9._\-\/]+$/;

/**
 * Validates that a user-entered or stored media/document URL is safe to render or link.
 * Allows https:, http:, local /assets/ paths, and safe raster image data URLs (blocks
 * javascript:, vbscript:, data:text/html, and SVG data URIs to prevent XSS).
 */
export function validateSafeMediaUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.length > 450_000) return false;
  if (SAFE_RELATIVE_ASSET_RE.test(trimmed) && !trimmed.includes('..')) {
    return true;
  }
  if (SAFE_IMAGE_DATA_URL_RE.test(trimmed)) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Sanitizes an external/CMS URL for safe JSX rendering; falls back if unsafe or empty.
 */
export function resolveSafeMediaUrl(rawUrl: string | undefined, fallback: string): string {
  if (!rawUrl) return fallback;
  return validateSafeMediaUrl(rawUrl) ? rawUrl.trim() : fallback;
}

/**
 * Validates a remote URL strictly for Firestore persistence (no base64 blobs).
 */
export function isValidFirestoreSafeUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 1000) return false;
  if (SAFE_RELATIVE_ASSET_RE.test(trimmed) && !trimmed.includes('..')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Returns whether a partner/distributor/supplier may see the document.
 * Hidden documents (`visibleToPartner === false`) are strictly omitted from Partner Hub.
 */
export function isDocumentVisibleToPartner(
  doc: Pick<PartnerDocumentRecord, 'visibleToPartner'>
): boolean {
  return doc.visibleToPartner !== false;
}

/**
 * Returns whether a partner/distributor/supplier is allowed to edit/replace a document.
 * Strict read-only applies to:
 *  - Locked documents (`lockedByInternal === true`)
 *  - Cooperation/agreement documents (`categoryGroup === 'agreement' || isAgreementOrCooperation === true`)
 *  - Internal-uploaded documents (`uploadedBySide === 'internal'`)
 * Partners can only edit/replace their own unlocked, non-agreement uploads.
 */
export function canPartnerEditOrReplaceDocument(
  doc: Pick<
    PartnerDocumentRecord,
    'categoryGroup' | 'lockedByInternal' | 'uploadedBySide' | 'isAgreementOrCooperation'
  >
): boolean {
  if (doc.lockedByInternal === true) return false;
  if (doc.categoryGroup === 'agreement' || doc.isAgreementOrCooperation === true) return false;
  if (doc.uploadedBySide === 'internal') return false;
  return true;
}

/**
 * Returns whether a document should be classified as a read-only agreement/cooperation file for partners.
 */
export function isAgreementDocument(
  doc: Pick<PartnerDocumentRecord, 'categoryGroup' | 'isAgreementOrCooperation'>
): boolean {
  return doc.categoryGroup === 'agreement' || doc.isAgreementOrCooperation === true;
}
