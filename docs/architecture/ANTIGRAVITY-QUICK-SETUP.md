# COMOVIA Google Antigravity — Quick Setup

## MCP servers
| Name | Endpoint | Purpose |
|---|---|---|
| meshy | https://mcp.meshy.ai/mcp | 3D generation and asset tasks |
| rodin | https://api.hyper3d.com/api/mcp | 3D generation and task operations |
| spline | https://mcp.spline.design/mcp | Scene authoring and export |

## Setup
1. Open the COMOVIA repository in Antigravity and trust the workspace.
2. Open Agent panel → MCP Servers → Manage MCP Servers → View raw config.
3. Confirm the three servers are loaded from .agents/mcp_config.json.
4. Complete each provider's OAuth sign-in.
5. Test read-only profile, balance and tool discovery first.
6. Keep tool approval enabled.

## Safe first prompts
- Check Meshy tools and available credits; do not generate.
- List Rodin tools and available tiers; do not start a task.
- Inspect Spline scene tools; do not publish.
- Review COMOVIA's existing 3D implementation and propose an additive prototype.

Generation, texturing, remeshing, downloads and publishing may consume credits or change external assets. Obtain explicit approval before those operations. Never store API keys in this workspace config.
