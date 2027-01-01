import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canPartnerEditOrReplaceDocument,
  isAgreementDocument,
  isDocumentVisibleToPartner,
  isValidFirestoreSafeUrl,
  resolveSafeMediaUrl,
  validateSafeMediaUrl,
} from './partnerHub/documentAccess';

describe('partner document visibility and read-only enforcement', () => {
  it('hides documents explicitly marked visibleToPartner=false', () => {
    assert.equal(isDocumentVisibleToPartner({ visibleToPartner: false }), false);
    assert.equal(isDocumentVisibleToPartner({ visibleToPartner: true }), true);
    assert.equal(isDocumentVisibleToPartner({}), true);
  });

  it('forces read-only for agreements, cooperation files, locked docs, and internal uploads', () => {
    assert.equal(
      canPartnerEditOrReplaceDocument({ categoryGroup: 'agreement' }),
      false
    );
    assert.equal(
      canPartnerEditOrReplaceDocument({
        categoryGroup: 'supporting_evidence',
        isAgreementOrCooperation: true,
      }),
      false
    );
    assert.equal(
      canPartnerEditOrReplaceDocument({
        categoryGroup: 'certificate',
        lockedByInternal: true,
      }),
      false
    );
    assert.equal(
      canPartnerEditOrReplaceDocument({
        categoryGroup: 'supporting_evidence',
        uploadedBySide: 'internal',
      }),
      false
    );
  });

  it('allows partners to edit/replace their own unlocked non-agreement uploads', () => {
    assert.equal(
      canPartnerEditOrReplaceDocument({
        categoryGroup: 'supporting_evidence',
        uploadedBySide: 'partner',
        lockedByInternal: false,
        isAgreementOrCooperation: false,
      }),
      true
    );
    assert.equal(isAgreementDocument({ categoryGroup: 'certificate' }), false);
    assert.equal(
      isAgreementDocument({ categoryGroup: 'certificate', isAgreementOrCooperation: true }),
      true
    );
  });

  it('validates safe media/document URLs and blocks dangerous schemes', () => {
    assert.equal(validateSafeMediaUrl('https://example.com/file.pdf'), true);
    assert.equal(validateSafeMediaUrl('/assets/aistudio/photo.jpg'), true);
    assert.equal(validateSafeMediaUrl('javascript:alert(1)'), false);
    assert.equal(validateSafeMediaUrl('data:text/html;base64,PHNjcmlwdD4='), false);
    assert.equal(validateSafeMediaUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
    assert.equal(
      resolveSafeMediaUrl('javascript:evil()', '/assets/fallback.jpg'),
      '/assets/fallback.jpg'
    );
    assert.equal(isValidFirestoreSafeUrl('https://example.com/photo.jpg'), true);
    assert.equal(isValidFirestoreSafeUrl('/assets/aistudio/img.jpg'), true);
    assert.equal(isValidFirestoreSafeUrl('data:image/png;base64,AAAA'), false);
  });
});
