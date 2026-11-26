# launchdarkly-flag-cleanup-demo

![Project logo](./logo.png)

[Lead repository on GitLab](https://gitlab.com/universalamateur1/launchdarkly-flag-cleanup-demo)
GitLab Duo Agent Platform × LaunchDarkly demo — when a merge request transitions from draft to ready, a custom flow scans the diff for LaunchDarkly feature-flag references, queries LD's feature-management MCP for each flag's cleanup-readiness, and (after human approval) opens a cleanup MR that removes the flag check and keeps the rolled-out variation.

Built 2026-05-19 as the joint demo artifact for the GitLab × LaunchDarkly weekly sync. SA: Falko Sieverding (GitLab). Partner SA: Breno Gomes. LD-side leads: Eric Angeles + Natalie Friedman (MCP marketplace).
## Demo flow
1. Developer marks an MR ready for review.
  
2. `merge_request_ready` trigger fires the `launchdarkly-cleanup` custom flow.
  
3. `extract_flag_keys` scans the MR diff for LD SDK call sites (`client.variation`, `useFeature`, `LDClient.boolVariation`, `getFlag`).
  
4. `query_ld` calls the LD feature-management MCP for each flag — reads rollout state, variations, and tags. A flag is "cleanup-ready" if LD tags it `cleanup-ready` (curation lives in LD, not in the flow's prompt).
  
5. `human_approval` (HITL, GA in 19.0) surfaces the candidate list.
  
6. `open_cleanup_mr` removes the flag-check branches keeping the rolled-out variation, opens a new MR via the composite-identity service account, links the original MR + LD flag URLs in the description.
  
## Build path — Path B today, Path A when LD lands in the AI Catalog
This repo wires the LD MCP via **Path B (hand-declared** `.gitlab/duo/mcp.json`**)** today. LaunchDarkly's hosted MCP is a **public OAuth client with Dynamic Client Registration (DCR) + PKCE** — there is no `client_id`/`client_secret` to obtain or store. On first connect GitLab auto-registers itself via DCR and runs the OAuth flow; `mcp.json` only needs the endpoint URL. Migration to **Path A (AI Catalog)** becomes a one-file swap once LD's consolidated MCP is accepted into [gitlab-org/gitlab#591969](https://gitlab.com/gitlab-org/gitlab/-/work_items/591969) (proposed 2026-06-02, both connectivity gates verified passing — [comment](https://gitlab.com/gitlab-org/gitlab/-/work_items/591969#note_3411981566)).

| Aspect | Path B (now) | Path A (after catalog acceptance) |
| --- | --- | --- |
| MCP declaration | `.gitlab/duo/mcp.json` block | Catalog-resolved by name |
| OAuth | DCR + PKCE, auto-registered on first connect — no static credentials | DCR-auto-registered via the catalog |
| Migration cost | —   | Delete the `mcp.json` block, reference catalog entry |

> **Scope caveat:** LD's default grant over-scopes to `reader writer observability`. `mcp.json` has no field to constrain OAuth scope, so Path B cannot pin the connection to read-only — the injected toolset may include flag-mutation tools. Constraining to `scope=reader` is a Path A / catalog-registration concern (raised in the #591969 comment).

The migration sequence is documented in `docs/path-a-migration.md`.
## Prerequisites
- Project lives in a top-level group with **Premium or Ultimate** + Agent Platform enabled, "Allow flow execution" + "Allow foundational flows" turned on.
  
- `merge_request_ready_flow_trigger` enabled on the scope (confirmed on gitlab.com for `fsieverding` as of 2026-05-19).
  
- A LaunchDarkly login with **Reader** access to the target project/environment (OAuth via DCR on first connect — no pre-registered credentials, no secret).
  
- DAP service account auto-created with Developer role on first flow run (composite identity — no per-tool scope wiring needed).
  
## Layout
```
.gitlab/duo/
├── agent-config.yml              — minimal DAP project config
└── mcp.json                      — declares the LD MCP for Path B (endpoint only; OAuth via DCR)
ai-catalog/
└── launchdarkly-cleanup.flow.yml — the custom flow, Flow Registry v1 (SaaS-compatible; live as catalog #1009977 v1.2.0)
docs/
├── path-a-migration.md           — when + how to swap to AI Catalog
├── ld-mcp-tool-reference.md      — LD MCP tools the flow calls
└── issue-591969-comment-draft.md — AI Catalog candidate proposal (posted 2026-06-02)
src/                              — sample app code with LD FF references
```
## Status
| Item | Status |
| --- | --- |
| Project skeleton | Created 2026-05-19 |
| `merge_request_ready` trigger | Configured on the scope (gitlab.com-wide for fsieverding) |
| LD OAuth | DCR + PKCE verified live 2026-06-02 — no credentials to provision |
| Flow YAML | Live in AI Catalog as flow #1009977 **v1.2.0** (pushed via `aiCatalogFlowUpdate` 2026-06-03, validated by the deployed DWS). SaaS-compatible variant: custom response schemas omitted because gitlab.com's deployed DWS predates the 2026-05-18 in-config response-schema feature — re-add once it ships. Not yet runtime-tested end-to-end. |
| Sample app with FF references | Scaffolded |
| LD MCP wiring smoke test | Endpoint reachable; full OAuth round-trip confirmed 2026-06-02 |
| AI Catalog candidacy | Proposed in [gitlab-org/gitlab#591969](https://gitlab.com/gitlab-org/gitlab/-/work_items/591969#note_3411981566) (2026-06-02) |
| Demo recording | Pending working end-to-end |
