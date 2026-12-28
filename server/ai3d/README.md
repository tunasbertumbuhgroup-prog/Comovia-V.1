# COMOVIA 3D Provider Adapter Boundary

This directory defines the server-side boundary for Meshy, Tripo and Rodin adapters. It is not a public API route and must not be imported into browser code.

Before mounting routes, implement Firebase ID-token verification plus explicit internal role/custom-claim checks, persistent owner-bound job records, opaque app job IDs, distributed quotas and budget ceilings, idempotency, audit logging, approved image-host allowlisting, controlled uploads, and company-owned asset storage.

Keep provider API keys in deployment secrets only. Do not add real keys to Git or VITE_ variables. Use async jobs; never let a client poll arbitrary provider task IDs. Require human review before publishing generated product assets.

The provider-neutral contract is in types.ts. Provider-specific adapters should own authentication, API versions, task lifecycle, billing metadata and error normalization. Test with mocks first and authorized staging credentials second.
