---
name: deshimock-deploy
description: Deploy DeshiMock to Cloudflare Workers. Use for release, hotfix, or environment setup.
---

# Deploy to Production

This skill guides deploying DeshiMock to Cloudflare Workers.

## Prerequisites

- Cloudflare account with Workers Paid plan
- Wrangler authenticated (`pnpm exec wrangler login`)
- All secrets set in Cloudflare dashboard or via CLI
- Tests passing

## Pre-Deploy Checklist

### 1. Verify Tests Pass

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm format:check
```

### 2. Verify Local Build

```bash
pnpm build:cloudflare
```

Check for:
- No build errors
- No TypeScript errors
- Bundle size reasonable (<10 MB)

### 3. Test in Workers Preview

```bash
pnpm preview
```

Test:
- [ ] Login works
- [ ] Generation produces valid data
- [ ] Downloads work (SQL, JSON, CSV)
- [ ] History saves and loads

### 4. Check Secrets

Verify all required secrets are set:

```bash
pnpm exec wrangler secret list
```

Required:
- `GLM_API_KEY` (or `GEMINI_API_KEY`)
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_APP_URL`

## Deploy

### Standard Deploy

```bash
pnpm deploy
```

This runs:
1. `pnpm build:cloudflare` — OpenNext build
2. `opennextjs-cloudflare deploy` — Upload to Cloudflare

### First-Time Setup

If secrets not set:

```bash
# Set secrets (one-time)
pnpm exec wrangler secret put GLM_API_KEY
# Enter value when prompted

pnpm exec wrangler secret put SUPABASE_SERVICE_ROLE_KEY
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_URL
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
pnpm exec wrangler secret put NEXT_PUBLIC_APP_URL

# Then deploy
pnpm deploy
```

## Post-Deploy Verification

### 1. Smoke Test

Visit production URL and test:
- [ ] Landing page loads
- [ ] Sign in works
- [ ] Generate produces data
- [ ] Downloads work

### 2. Check Logs

```bash
pnpm exec wrangler tail
```

Look for:
- No 500 errors
- No secret leaks
- Normal request patterns

### 3. Monitor Metrics

In Cloudflare Dashboard:
- Request count
- Error rate
- CPU time
- Subrequest count

## Rollback

If issues found:

```bash
# List deployments
pnpm exec wrangler deployments list

# Rollback to previous
pnpm exec wrangler rollback
```

## Hotfix Deploy

For urgent fixes:

```bash
# 1. Make fix on main branch
git checkout main
git pull origin main

# 2. Make minimal fix
# Edit files...

# 3. Test locally
pnpm test
pnpm preview

# 4. Commit and push
git add .
git commit -m "fix: urgent issue description"
git push origin main

# 5. Deploy immediately
pnpm deploy

# 6. Verify
# Visit site, check logs
```

## Custom Domain Setup

To add a custom domain:

1. Cloudflare Dashboard → Workers & Pages → deshimock
2. Settings → Domains → Add Domain
3. Enter domain (e.g., `deshimock.com`)
4. Update DNS if needed
5. Update Supabase redirect URLs
6. Update `NEXT_PUBLIC_APP_URL` secret

## Troubleshooting

### Build Fails

```bash
# Check for TypeScript errors
pnpm typecheck

# Check build output
DESHIMOCK_DEPLOY_TARGET=cloudflare pnpm build 2>&1 | head -100
```

### Deploy Fails

```bash
# Check wrangler auth
pnpm exec wrangler whoami

# Re-authenticate if needed
pnpm exec wrangler login
```

### Runtime Errors

```bash
# Stream logs
pnpm exec wrangler tail

# Check for specific errors
pnpm exec wrangler tail --format=json | grep error
```

## Checklist

- [ ] All tests pass
- [ ] Local preview works
- [ ] Secrets verified
- [ ] Deploy successful
- [ ] Smoke test passed
- [ ] Logs show no errors
- [ ] Metrics normal
