# Task 20: SQL Execution Prevention ESLint Rule

## Status

✅ **Done**

## Goal

Add defense-in-depth ESLint rule blocking SQL execution imports.

## Context & Relevant Files

- `eslint.config.mjs` - ESLint configuration
- `docs/PRODUCTION_PLAN.md` - Phase 3.4
- `.cursor/rules/security.mdc` - Security rules

## Dependencies

- Task 19 (prompt injection) should be complete

## Step-by-Step Scope

1. Create `eslint-rules/no-execute-sql.js`:
   ```javascript
   module.exports = {
     meta: {
       type: 'problem',
       docs: {
         description: 'Disallow SQL execution functions',
       },
       schema: [],
     },
     create(context) {
       const banned = [
         'execute_sql',
         'rpc',
         'raw',
         'query',
         'exec',
       ];
       
       return {
         ImportDeclaration(node) {
           for (const spec of node.specifiers) {
             if (spec.type === 'ImportSpecifier' &&
                 banned.includes(spec.imported.name)) {
               context.report({
                 node: spec,
                 message: `Importing '${spec.imported.name}' is forbidden for security`,
               });
             }
           }
         },
         CallExpression(node) {
           if (node.callee.type === 'Identifier' &&
               banned.includes(node.callee.name)) {
             context.report({
               node,
               message: `Calling '${node.callee.name}' is forbidden for security`,
             });
           }
         },
       };
     },
   };
   ```

2. Update `eslint.config.mjs`:
   ```javascript
   import noExecuteSql from './eslint-rules/no-execute-sql.js';
   
   export default [
     // ... existing config
     {
       plugins: {
         'deshimock': {
           rules: {
             'no-execute-sql': noExecuteSql,
           },
         },
       },
       rules: {
         'deshimock/no-execute-sql': 'error',
       },
     },
   ];
   ```

3. Update `src/security/no-execute.test.ts`:
   - Verify ESLint rule catches violations
   - Test all banned function names

4. Update AGENTS.md:
   - Document SQL execution prohibition
   - Reference ESLint rule

## Explicitly Out of Scope

- Do NOT add runtime SQL blocking
- Do NOT modify Supabase client usage
- Do NOT add query logging

## Acceptance Criteria

- [x] ESLint rule blocks execute_sql imports
- [x] ESLint rule blocks rpc, raw, query calls
- [x] Existing code passes lint
- [x] Documentation updated

## Verification Commands

```bash
pnpm lint
pnpm test -- src/security/
```

## Agent Prompt

```
Complete task 20-sql-execution-guard from docs/tasks/.

Goal: Add ESLint rule blocking SQL execution.

Create:
1. eslint-rules/no-execute-sql.js - custom rule
2. Update eslint.config.mjs - enable rule
3. Update src/security/no-execute.test.ts

Banned functions:
- execute_sql, rpc, raw, query, exec

Update AGENTS.md to document the prohibition.

Verify existing code passes lint.
```
