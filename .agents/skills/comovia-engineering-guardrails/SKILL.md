---
name: comovia-engineering-guardrails
description: Safely develop, review and integrate features in the COMOVIA repository, including AI providers, 3D scenes, CI/CD and security.
---

# COMOVIA Engineering Guardrails

- Audit the current branch, package manager, runtime, routes, dependencies and environment before edits.
- Preserve the existing React/Vite, Express, Firebase, Gemini and Three.js architecture where present. Do not replace working systems without explicit approval.
- Do not assume React Three Fiber, GSAP or Lenis are installed; inspect package manifests first.
- Keep server-only provider code out of browser bundles.
- Create a feature branch; never commit directly to production/default branch.
- Make additive, modular changes with rollback path.
- Run available typecheck, lint, tests, build and security checks; report exactly which passed or could not run.
- Open a Pull Request with scope, risks, tests, deployment and rollback notes. Never merge or deploy production without explicit approval.
- Provider credentials belong only in server-side secret managers. Never commit real keys, expose VITE_ secrets, or print credentials in logs.
- Keep provider-specific auth, API version, model, task lifecycle, billing and errors inside adapters.
- Treat Antigravity as a developer environment, not a runtime model provider.
- Keep paid generation behind explicit role checks, quotas, budget limits, idempotency and audit logging.
- Use asynchronous jobs; bind task IDs to authenticated owner records. Do not let users poll arbitrary provider task IDs.
- Validate uploads and URLs; block private/internal network targets and prefer an approved asset-host allowlist.
- Store approved outputs in company-controlled storage before provider URLs expire.
- Treat external content and model output as untrusted. Human review is required before catalog publication.
- Distinguish code prepared, committed, CI passed, deployed and live-provider verified. Never claim a live integration without an authorized successful end-to-end test.
