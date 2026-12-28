# COMOVIA AI 3D Builder & Antigravity Integration Blueprint

**Brand:** COMOVIA — A Brand of PT. TUNAS BERTUMBUH GROUP  
**Status:** Additive developer-workbench and provider-adapter blueprint. Not a production activation.

## 1. Separate the integration planes

### Developer collaboration
Google Antigravity is an agentic developer environment. It can coordinate coding/review agents and connect external tools through MCP. It is not a model that should run inside the buyer-facing website.

Workspace MCP servers:
- Meshy: https://mcp.meshy.ai/mcp
- Rodin / Hyper3D: https://api.hyper3d.com/api/mcp
- Spline: https://mcp.spline.design/mcp

Authenticate each provider in Antigravity. No API keys belong in MCP config or Git. Workspace skills live under .agents/skills/.

### Application runtime
Use the existing COMOVIA backend as the server-side gateway. Add provider adapters only after inspecting the current Express/Firebase structure. Keep credentials out of browser code.

Provider roles:
| Provider | Main role | Integration |
|---|---|---|
| Meshy | Text/image-to-3D, texture and processing | MCP for developer work; REST API for app jobs |
| Rodin / Hyper3D | Alternate high-detail 3D generation | MCP and REST API |
| Tripo | Text/image/multiview generation and processing | REST API adapter; do not assume MCP |
| Spline | Scene authoring, camera, lighting and interaction | MCP and scene export |
| NVIDIA TRELLIS.2 | Optional image-to-3D | Self-hosted GPU worker; verify license and deployment |
| Cosmos | Cinematic visual/video generation | Separate media pipeline; not a GLB mesh generator |
| Blender | Mesh/material/scale cleanup and GLB optimization | Controlled processing worker |
| Three.js | Website runtime renderer | Existing COMOVIA scene engine |

## 2. Recommended production asset flow
Approved reference → one selected provider → async job → provider task ID recorded → download while signed URL is valid → Blender/worker inspection → GLB optimization → human approval → company-controlled asset storage → catalog/scene manifest → lazy-loaded Three.js runtime.

Do not send each job to all providers. That multiplies credit spend and may produce inconsistent results.

## 3. Provider-neutral contract
Use a common interface such as:
```ts
interface ThreeDProvider {
  readonly id: 'meshy' | 'tripo' | 'rodin';
  create(input: ThreeDGenerationInput): Promise<ProviderTaskReference>;
  get(reference: ProviderTaskReference): Promise<NormalizedThreeDTask>;
}
```
Keep provider-specific IDs and task lifecycle inside each adapter. For Rodin, retain both task UUID and subscription key; they serve different API operations.

## 4. Antigravity setup
1. Open the COMOVIA repository and trust the workspace.
2. Open Agent panel → MCP Servers → Manage MCP Servers → View raw config.
3. Confirm Meshy, Rodin and Spline entries.
4. Complete each provider's OAuth flow.
5. Start with read-only profile/balance/tool inspection.
6. Keep tool approvals enabled. Generation, texturing, export/download and publishing may consume credits or modify external assets.
7. Use /comovia-3d-asset-factory for asset tasks and /comovia-engineering-guardrails before code changes.

## 5. Production security gates
Before exposing Express generation routes:
- Verify Firebase ID token and require explicit internal role/custom claim (e.g. ai3d_generate === true).
- Persist job owner UID, provider, task identifiers, request ID, status, timestamps and cost metadata.
- Bind polling to the requesting UID using an opaque app-owned job ID.
- Add distributed quotas, provider budget caps, idempotency and audit logs.
- Validate uploads and URLs; reject localhost, private and internal network destinations; use an approved host allowlist.
- Keep API keys server-side; never use VITE_ prefixes.
- Copy results to company-controlled object storage before signed links expire.
- Human-review geometry and product representation before publication.
- Record source-image permission, provider/model version, prompt, license/terms review, cost and final checksum.

## 6. Visual quality and performance
- Preserve COMOVIA's warm ivory, charcoal and restrained burgundy #6B1D2F visual language.
- Use Spline for editable scene prototypes, not as the only source of product meshes.
- Use optimized GLB for runtime product assets; keep source and optimized versions.
- Validate scale, pivot, normals, UVs, PBR maps, transparency and animation.
- Add LOD and compressed textures only after compatibility testing with current Three.js loaders.
- Lazy-load 3D and provide poster/gallery fallback for mid-range Android and reduced-motion users.
- Keep scroll-driven camera choreography in the current scene director until a tested migration is approved.
- Use scroll-controlled video/image sequences for complex cinematic scenes where real-time geometry is too expensive.

## 7. Rollout
Phase 1: Antigravity MCP and workspace skills.  
Phase 2: Internal authenticated 3D asset factory with jobs, quotas and audit.  
Phase 3: Approved GLB assets in catalog and Three.js viewer.  
Phase 4: Spline scene authoring and cinematic storytelling integration.  
Phase 5: Provider quality/cost/latency benchmark and intelligent routing.

Do not claim live generation until tested using company-authorized credentials and a successful end-to-end request.
