---
name: comovia-3d-asset-factory
description: Plan, generate, review, optimize and prepare 3D assets and scenes for COMOVIA using Meshy, Rodin, Spline, Tripo, TRELLIS.2, Blender and the existing Three.js scene system.
---

# COMOVIA 3D Asset Factory

## Mission
Create reusable, lightweight, visually coherent assets for COMOVIA's immersive global trade experience. Preserve the existing Three.js scene architecture unless the repository owner approves a migration.

## Provider roles
- Spline MCP: author/edit scenes, cameras, lighting and interactions; export only after review.
- Meshy: text/image-to-3D, texturing, remesh and asset processing.
- Rodin / Hyper3D: alternate text/image-to-3D generation.
- Tripo: use documented REST API through server-side adapters; do not assume MCP availability.
- NVIDIA TRELLIS.2: optional self-hosted GPU image-to-3D worker, not a browser dependency or assumed hosted endpoint.
- Blender: inspect scale, pivots, geometry, materials, LOD and GLB export.
- Three.js: runtime rendering of approved optimized assets.

## Cost and approval
1. Inspect account plan, available model, estimated credits and output rights.
2. Do not start generation, texturing, remesh, animation, paid export or publishing until the user approves the specific job or budget.
3. Start with one representative asset. Never fan out to every provider automatically.
4. Record provider, model/version, prompt, task ID, estimated/actual credits, source rights, reviewer and asset checksum.
5. Avoid autonomous retries that can create duplicate paid jobs.

## COMOVIA visual direction
Minimalist luxury; warm ivory, deep charcoal and restrained burgundy #6B1D2F. Photorealistic PBR where appropriate. Avoid clutter, exaggerated glow and cartoon styling. Optimize for desktop and mid-range Android.

## Factual integrity
Generated commodity models are illustrative unless verified against physical reference. Never present generated geometry as proof of dimensions, grade, origin, certification or quality. Do not fabricate facilities, ports, shipments, certificates or customer logos. Obtain permission before uploading third-party references. Do not send confidential documents or personal data to hosted trial services without approval and suitable terms.

## Required pipeline
Inspect scene → specify asset → select one provider → obtain cost approval → generate → inspect in Blender → optimize GLB → test in existing Three.js runtime → human approval → publish to company-controlled storage → record provenance and rights.

## Runtime
Keep provider keys server-side. Use authenticated asynchronous jobs, persistent ownership, quotas, budget ceilings, idempotency and audit logs. Never expose generation or polling endpoints publicly without authorization.
