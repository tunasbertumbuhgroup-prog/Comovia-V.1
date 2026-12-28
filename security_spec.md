# COMOVIA Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: No document outside explicitly matched paths can be read or written.
2. **PII Isolation**: `/users/{userId}/private/profile` is strictly readable and writable only by `userId` (with verified email) or a verified admin.
3. **Note Ownership**: Every document in `/users/{userId}/notes/{noteId}` requires `ownerId == userId == request.auth.uid`.
4. **Immutable Fields**: `uid`, `ownerId`, and `createdAt` can never change after creation.
5. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`.
6. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_-]+$` (`<= 128`), strings enforce `maxLength` matching `firebase-blueprint.json`, and no shadow fields are allowed.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read on `/users/{uid}/notes/{noteId}` -> DENY.
2. Unauthenticated write on `/users/{uid}/private/profile` -> DENY.
3. Cross-user GET on another user's `/users/{otherUid}/private/profile` -> DENY.
4. Cross-user LIST on `/users/{otherUid}/notes` -> DENY.
5. Identity spoof: create note with `ownerId: "victimUid"` -> DENY.
6. Shadow field: create note with extra `isAdmin: true` -> DENY.
7. Oversized ID: create note with 150-char document ID -> DENY.
8. Oversized content: create note with 5000-char `content` -> DENY.
9. Invalid category enum: create note with `category: "secret"` -> DENY.
10. Timestamp spoof: create note with client-chosen `createdAt` != `request.time` -> DENY.
11. Immutable mutation: update note changing `ownerId` or `createdAt` -> DENY.
12. Unverified email spoofing admin email (`email_verified: false`) -> DENY.
