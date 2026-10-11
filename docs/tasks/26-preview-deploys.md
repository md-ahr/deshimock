# Task 26: PR Preview Deploys

## Status

✅ **Done**

## Goal

Add automatic preview deployments on pull requests.

## Context & Relevant Files

- `.github/workflows/ci.yml` - Current CI
- `wrangler.jsonc` - Workers config
- `docs/PRODUCTION_PLAN.md` - Phase 5.2

## Dependencies

- Task 25 (E2E tests) should be complete

## Step-by-Step Scope

1. Create `.github/workflows/preview.yml`:
   ```yaml
   name: Preview Deploy
   
   on:
     pull_request:
       types: [opened, synchronize, reopened]
   
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         
         - uses: pnpm/action-setup@v3
           with:
             version: 9
         
         - uses: actions/setup-node@v4
           with:
             node-version: 20
             cache: 'pnpm'
         
         - run: pnpm install
         - run: pnpm build
         
         - name: Deploy to preview
           uses: cloudflare/wrangler-action@v3
           with:
             apiToken: ${{ secrets.CF_API_TOKEN }}
             command: deploy --env preview
           env:
             PR_NUMBER: ${{ github.event.pull_request.number }}
         
         - name: Comment preview URL
           uses: actions/github-script@v7
           with:
             script: |
               github.rest.issues.createComment({
                 issue_number: context.issue.number,
                 owner: context.repo.owner,
                 repo: context.repo.repo,
                 body: '🚀 Preview deployed to: https://pr-${{ github.event.pull_request.number }}.deshimock.workers.dev'
               })
   ```

2. Update `wrangler.jsonc`:
   ```json
   {
     "env": {
       "preview": {
         "name": "deshimock-pr-${PR_NUMBER}",
         "routes": []
       }
     }
   }
   ```

3. Create `.github/workflows/deploy.yml`:
   ```yaml
   name: Production Deploy
   
   on:
     push:
       branches: [main]
   
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         # ... setup steps
         
         - name: Deploy to production
           uses: cloudflare/wrangler-action@v3
           with:
             apiToken: ${{ secrets.CF_API_TOKEN }}
             command: deploy
         
         - name: Smoke test
           run: |
             curl -f https://deshimock.drawtheme.com/api/health || exit 1
   ```

4. Create health check endpoint `app/api/health/route.ts`:
   ```typescript
   export function GET() {
     return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
   }
   ```

## Explicitly Out of Scope

- Do NOT add staging environment
- Do NOT add manual approval gates
- Do NOT add rollback automation

## Acceptance Criteria

- [ ] PR creates preview deployment
- [ ] Preview URL commented on PR
- [ ] Main merge deploys to production
- [ ] Smoke test runs after deploy

## Verification Commands

```bash
# Open PR and verify preview deploy
# Merge to main and verify production deploy
```

## Agent Prompt

```
Complete task 26-preview-deploys from docs/tasks/.

Goal: Add automatic preview and production deploys.

Create:
1. .github/workflows/preview.yml - PR preview deploys
2. .github/workflows/deploy.yml - main → production
3. Update wrangler.jsonc - preview environment
4. app/api/health/route.ts - smoke test endpoint

Preview URL format: pr-{number}.deshimock.workers.dev

Comment preview URL on PR automatically.
```
