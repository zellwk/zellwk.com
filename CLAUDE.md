# Claude.md — zellwk.com

## Testing a signup

- zellwk.com's `/api/sendy/` sends a Meta CAPI "Lead" to the live pixel from `astro dev` too. PostHog sends only in a build or with `PUBLIC_POSTHOG_DEBUG=true`. Start the server with `FB_CAPI_TOKEN=invalid npx astro dev` for a test signup: a shell variable beats `.env`, and the log prints "Meta CAPI Lead failed".
