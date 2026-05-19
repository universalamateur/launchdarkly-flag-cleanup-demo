# LaunchDarkly MCP — tool reference for this demo

The `launchdarkly-cleanup` flow calls LD's feature-management MCP
(`launchdarkly_fm`). This document is a quick reference for which LD MCP tools
the flow uses and what each is for.

Source: <https://launchdarkly.com/docs/home/getting-started/mcp> +
<https://github.com/launchdarkly/mcp-server>.

## Tools the flow calls

| Tool | Used in step | Why |
|---|---|---|
| `searchFeatureFlags` (or `list_flags`) | `query_ld` | Confirm flag keys extracted from the MR diff exist in the LD project. Filters out false-positive matches (e.g. string literals that look like flag keys but aren't registered). |
| `getFeatureFlag` (project + env scoped) | `query_ld` | Read each flag's rollout state, variations, and tags. The flow makes cleanup-readiness decisions off `tags` + `archived` fields. |
| `getProject` (or environment list) | `query_ld` (optional) | Discover which environments to scope `getFeatureFlag` against. Defaults to `production` if not specified. |

## Tools the flow does NOT use (yet)

| Tool | Why not | When we'd add it |
|---|---|---|
| `createFeatureFlag` | Flow is read-only against LD | Out of scope for cleanup |
| `updateFeatureFlag` (archive) | Would require write scope on the LD OAuth client | Future: extend flow to auto-archive a flag after cleanup-MR merges |
| Observability MCP tools (`getFlagEvaluations`) | Today the demo trusts LD-side tagging; runtime-evaluation data is not consulted | Future: add a "no evaluations in last 30 days" criterion for stricter cleanup-readiness |

## OAuth scopes the pre-registered client needs

For the read-only flow as scaffolded, LD should issue an OAuth client with:
- Read on `flag` resources
- Read on `project` + `environment` resources

If we later extend the flow to auto-archive flags after cleanup MRs merge, add:
- Write on `flag` resources (scoped to the demo project on LD's side)
