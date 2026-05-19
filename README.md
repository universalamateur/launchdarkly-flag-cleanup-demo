# launchdarkly-flag-cleanup-demo

GitLab Duo Agent Platform × LaunchDarkly demo — when a merge request transitions from
draft to ready, a custom flow scans the diff for LaunchDarkly feature-flag references,
queries LD's feature-management MCP for each flag's cleanup-readiness, and (after
human approval) opens a cleanup MR that removes the flag check and keeps the
rolled-out variation.

Built 2026-05-19 as the joint demo artifact for the GitLab × LaunchDarkly weekly
sync. SA: Falko Sieverding (GitLab). Partner SA: Breno Gomes. LD-side leads:
Eric Angeles + Natalie Friedman (MCP marketplace).

## Demo flow

1. Developer marks an MR ready for review.
2. `merge_request_ready` trigger fires the `launchdarkly-cleanup` custom flow.
3. `extract_flag_keys` scans the MR diff for LD SDK call sites
   (`client.variation`, `useFeature`, `LDClient.boolVariation`, `getFlag`).
4. `query_ld` calls the LD feature-management MCP for each flag — reads rollout
   state, variations, and tags. A flag is "cleanup-ready" if LD tags it
   `cleanup-ready` (curation lives in LD, not in the flow's prompt).
5. `human_approval` (HITL, GA in 19.0) surfaces the candidate list.
6. `open_cleanup_mr` removes the flag-check branches keeping the rolled-out
   variation, opens a new MR via the composite-identity service account,
   links the original MR + LD flag URLs in the description.

## Build path — Path B today, Path A when LD lands in the AI Catalog

This repo wires the LD MCP via **Path B (hand-declared `mcp.json` + pre-registered
OAuth)** today. The migration to **Path A (AI Catalog auto-registration via DCR)**
becomes a one-file swap once LD's consolidated MCP is accepted into
[gitlab-org/gitlab#591969](https://gitlab.com/gitlab-org/gitlab/-/work_items/591969).

| Aspect | Path B (now) | Path A (after catalog acceptance) |
|---|---|---|
| MCP declaration | `.gitlab/duo/mcp.json` block | Catalog-resolved by name |
| OAuth | Pre-registered `client_id` + `secret` from LD, stored as masked CI/CD variables | DCR-auto-registered via the catalog |
| Migration cost | — | Delete the `mcp.json` block, reference catalog entry |

The migration sequence is documented in [`docs/path-a-migration.md`](docs/path-a-migration.md).

## Prerequisites

- Project lives in a top-level group with **Premium or Ultimate** + Agent Platform
  enabled, "Allow flow execution" + "Allow foundational flows" turned on.
- `merge_request_ready_flow_trigger` enabled on the scope (confirmed on
  gitlab.com for `fsieverding` as of 2026-05-19).
- LD pre-registered OAuth `client_id` + `secret` stored as **masked + protected**
  CI/CD variables: `LD_MCP_CLIENT_ID`, `LD_MCP_CLIENT_SECRET`.
- DAP service account auto-created with Developer role on first flow run
  (composite identity — no per-tool scope wiring needed).

## Layout

```
.gitlab/duo/
├── agent-config.yml         — minimal DAP project config
├── mcp.json                 — declares the LD feature-management MCP (Path B)
└── flows/
    └── launchdarkly-cleanup.yml   — the custom flow
docs/
├── path-a-migration.md      — when + how to swap to AI Catalog
└── ld-mcp-tool-reference.md — LD MCP tools the flow calls
src/                         — sample app code with LD FF references
```

## Status

| Item | Status |
|---|---|
| Project skeleton | Created 2026-05-19 |
| `merge_request_ready` trigger | Configured on the scope (gitlab.com-wide for fsieverding) |
| LD OAuth credentials | **Waiting on LD** (Eric Angeles / Natalie Friedman) |
| Flow YAML | Sketch in place — needs schema validation against Flow Registry v1 |
| Sample app with FF references | Scaffolded |
| LD MCP wiring smoke test | Pending OAuth creds |
| Demo recording | Pending working end-to-end |
