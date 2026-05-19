# Path A migration — swap LD MCP from hand-declared to AI Catalog

This repo wires the LaunchDarkly feature-management MCP via **Path B** (hand-declared
`mcp.json` + pre-registered OAuth). The plan is to swap to **Path A** (AI Catalog
auto-registration via DCR) the moment LD's consolidated MCP is accepted into the
catalog.

## Trigger conditions (all must hold)

1. LD ships the consolidated MCP (replaces the three current endpoints at
   `mcp.launchdarkly.com/mcp/{fm,aiconfigs,observability}` with a single endpoint).
2. LD confirms Dynamic Client Registration (DCR) support on the consolidated auth
   server.
3. LD posts the catalog-onboarding comment on
   [gitlab-org/gitlab#591969](https://gitlab.com/gitlab-org/gitlab/-/work_items/591969)
   per the [checklist Falko shared](https://gitlab.slack.com/archives/C0955PPD5HQ/p1778659730969799?thread_ts=1778612314.241279&cid=C0955PPD5HQ).
4. `#591969` accepts LD and `launchdarkly_fm` resolves to a catalog entry.

## Migration steps (one commit when ready)

1. Delete the `launchdarkly_fm` block in `.gitlab/duo/mcp.json`. If that's the
   only entry, replace the file contents with `{ "mcpServers": {} }` or remove
   the file entirely if the project has no other hand-declared MCPs.
2. The flow YAML already references `launchdarkly_fm` by name — no change
   needed there. DAP will resolve the name against the AI Catalog instead of
   the local `mcp.json`.
3. Remove the masked CI/CD variables `LD_MCP_CLIENT_ID` and `LD_MCP_CLIENT_SECRET`
   from the project (no longer used — catalog handles OAuth via DCR).
4. Update the project README — flip the status row "LD OAuth credentials" to
   "Catalog-managed" and the "Build path" section to reflect the swap.
5. Smoke test: trigger a draft → ready MR transition on a test MR with a
   known flag reference, verify the flow connects to LD MCP via catalog auth.

## Why the migration matters to LaunchDarkly (forward-looking story)

Path B works today but burdens the customer with manual OAuth client registration
on every demo project. Path A — once `#591969` accepts LD — means any GitLab
customer who turns on LD's MCP gets:

- Auto-registration via DCR (no manual `client_id`/`secret` distribution).
- A single catalog entry maintained by LD's MCP marketplace team, not duplicated
  in every `mcp.json`.
- Compatible with the broader AI Catalog governance + audit story GitLab is
  building.

The path from Path B to Path A is the concrete reason LD's consolidation + DCR
work matters to GitLab customers, not just to LD's internal product roadmap.
