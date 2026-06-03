<!-- Posted to gitlab-org/gitlab#591969 on 2026-06-02. -->

### New-group candidate: LaunchDarkly (feature management & progressive delivery)

@rkolosovskiy (PM) @knejad — proposing **LaunchDarkly's hosted MCP** as a candidate for a group not yet represented in the table: **feature management / progressive delivery**. Natural fit for DAP flows that reason about feature-flag state (flag cleanup, rollout gating, release verification).

What makes it worth slotting in now: it clears *both* connectivity blockers that are currently holding back other candidates in this issue — verified live against the service today (2026-06-02), including a full OAuth round-trip to a working token.

**✅ Single shared public endpoint** — the blocker on JFrog, Grafana, and Snowflake.
`https://mcp.launchdarkly.com/mcp/launchdarkly` (Streamable HTTP). One consolidated endpoint, not per-customer.

**✅ Dynamic Client Registration (RFC 7591)** — the blocker on Slack.
The authorization-server metadata advertises a working `registration_endpoint`:

```jsonc
// GET https://mcp.launchdarkly.com/.well-known/oauth-authorization-server/mcp/launchdarkly
{
  "issuer": "https://app.launchdarkly.com",
  "authorization_endpoint": "https://app.launchdarkly.com/trust/oauth/authorize",
  "token_endpoint": "https://app.launchdarkly.com/trust/oauth/token",
  "registration_endpoint": "https://app.launchdarkly.com/trust/oauth/register/dcr",  // DCR
  "revocation_endpoint": "https://app.launchdarkly.com/trust/oauth/revoke",
  "grant_types_supported": ["authorization_code", "refresh_token", "client_credentials"],
  "scopes_supported": ["reader", "writer", "observability"],
  "code_challenge_methods_supported": ["S256"],          // PKCE
  "token_endpoint_auth_methods_supported": ["none"]      // public client, no secret
}
```

So it's a **public OAuth client with DCR + PKCE** — no pre-shared `client_id`/`client_secret` to provision, which is exactly the property Slack lacks.

**One note for onboarding — pin scope to `reader`.** A token request with no explicit `scope` over-grants: the grant returns `scope: "reader writer observability"` (write access to flags). The registration should constrain the authorization request to `scope=reader` so the injected toolset can't mutate flags — `reader` is a valid standalone scope per `scopes_supported`.

Happy to share the protected-resource metadata trace and the DCR round-trip for the onboarding checklist.
