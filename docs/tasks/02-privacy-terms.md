# Task 02: Privacy Policy and Terms of Service Pages

## Status

✅ **Done**

## Goal

Add `/privacy` and `/terms` pages to resolve 404 errors and establish legal compliance.

## Context & Relevant Files

- `app/layout.tsx` - Root layout
- `components/marketing-footer.tsx` - Footer with broken links
- `docs/ui.md` - UI specification for page styling
- `docs/PRODUCTION_PLAN.md` - Phase 0.2 requirements

## Dependencies

None - can run in parallel with task 01.

## Step-by-Step Scope

1. Create `app/privacy/page.tsx`:
   - Server component, no client code
   - Title: "Privacy Policy - DeshiMock"
   - Render `PrivacyContent` component

2. Create `components/privacy-content.tsx`:
   - Static content covering:
     - Data collected: email, name, pasted schemas, generation history
     - Storage: Supabase Postgres, 7-day history auto-delete
     - No sale to third parties
     - Google Gemini data usage disclosure
     - Contact email for requests
   - Follow UI tokens from `docs/ui.md`

3. Create `app/terms/page.tsx`:
   - Server component
   - Title: "Terms of Service - DeshiMock"
   - Render `TermsContent` component

4. Create `components/terms-content.tsx`:
   - Static content covering:
     - Acceptable use (no illegal schemas)
     - Service availability (best effort, free tier limits)
     - Limitation of liability
     - User content ownership
     - Bangladesh jurisdiction
   - Follow UI tokens from `docs/ui.md`

5. Update `components/marketing-footer.tsx`:
   - Ensure `/privacy` and `/terms` links work
   - Add current year to copyright

6. Add metadata to both pages:
   - Description meta tags
   - Open Graph tags

## Explicitly Out of Scope

- Do NOT add cookie consent banner yet
- Do NOT add GDPR-specific features
- Do NOT create admin interface
- Do NOT modify auth flow

## Acceptance Criteria

- [x] `/privacy` renders privacy policy
- [x] `/terms` renders terms of service
- [x] Footer links navigate correctly
- [x] Pages follow UI tokens (dark theme, correct fonts)
- [x] No TypeScript errors
- [x] No accessibility violations (heading order, landmarks)

## Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
# Manual: visit /privacy and /terms in browser
```

## Agent Prompt

```
Complete task 02-privacy-terms from docs/tasks/.

Goal: Add privacy policy and terms of service pages.

Follow the deshimock-ui skill for styling:
- Dark theme from docs/ui.md
- Geist font
- Proper heading hierarchy

Content requirements:
- Privacy: data collected, storage, third parties, Gemini disclosure
- Terms: acceptable use, availability, liability, jurisdiction

Update the footer links in components/marketing-footer.tsx.

Do NOT add cookie consent or GDPR features yet.
```
