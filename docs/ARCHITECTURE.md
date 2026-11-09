# DeshiMock Architecture

This document describes the current architecture of DeshiMock and the target architecture for production scale.

---

## Overview

DeshiMock is a mock data generator that transforms SQL/Prisma schemas into relational Bangladesh-localized data. The system never executes user SQL—it parses schema text into an intermediate representation (IR), generates rows via LLM, validates with locale rules, and exports to SQL/JSON/CSV formats.

---

## Current Architecture

### System Context

```mermaid
graph TB
    subgraph Users
        DEV[BD Agency Developer]
        QA[QA Engineer]
    end
    
    subgraph DeshiMock
        WEB[Next.js App<br/>Cloudflare Workers]
    end
    
    subgraph External
        SUPA[Supabase<br/>Auth + Postgres]
        GEMINI[Gemini API<br/>Classification]
    end
    
    DEV -->|Paste Schema| WEB
    QA -->|Paste Schema| WEB
    WEB -->|Auth, History| SUPA
    WEB -->|Classify columns| GEMINI
    WEB -->|Download| DEV
    WEB -->|Download| QA
```

### Component Architecture

```mermaid
graph TB
    subgraph "Client (Browser)"
        UI[React Components<br/>SchemaForm, PreviewPanel]
    end
    
    subgraph "Edge (Cloudflare Workers)"
        NEXT[Next.js 16 App Router<br/>OpenNext Adapter]
        API[Route Handlers<br/>/api/generate, /api/history]
        AUTH[Supabase SSR Client]
    end
    
    subgraph "Core Logic"
        PARSE[Schema Parser<br/>SQL + Prisma]
        IR[Intermediate Representation<br/>Tables, Columns, FKs]
        GEN[Row Generator<br/>Seeded + locale]
        REPAIR[BD Locale Repair<br/>Names, Phones, Districts]
        EXPORT[Export Formatter<br/>SQL, JSON, CSV, ZIP]
    end
    
    subgraph "External Services"
        SUPA[(Supabase<br/>Postgres + Auth)]
        LLM[Gemini API]
    end
    
    UI --> NEXT
    NEXT --> API
    API --> AUTH
    AUTH --> SUPA
    API --> PARSE
    PARSE --> IR
    IR --> GEN
    GEN --> LLM
    GEN --> REPAIR
    REPAIR --> EXPORT
    EXPORT --> UI
```

### Data Flow: Generation Request

```mermaid
sequenceDiagram
    participant U as User
    participant C as Client
    participant A as /api/generate
    participant P as Parser
    participant G as Generator
    participant L as Gemini
    participant R as Repair
    participant E as Export
    participant S as Supabase
    
    U->>C: Paste schema + row count
    C->>A: POST /api/generate
    A->>S: Verify session
    S-->>A: User ID
    A->>S: Check quota (runs today)
    S-->>A: Count < limit
    A->>P: Parse schema text
    P-->>A: Schema IR
    
    loop For each table (parallel)
        A->>G: Generate rows
        G->>L: POST chat/completions
        L-->>G: JSON rows
        G->>R: Repair BD locale
        R-->>G: Validated rows
    end
    
    A->>E: Format exports
    E-->>A: SQL + JSON + CSV
    A-->>C: Response with exports
    C-->>U: Preview + downloads
```

### Module Structure

```
src/
├── auth/           # Supabase client, RLS helpers
├── config/         # limits.ts, env.ts, copy.ts
├── export/         # format.ts (SQL/JSON/CSV), zip.ts
├── generate/       # run.ts, model-payload.ts
├── gemini/         # Gemini client + response validation
├── llm/            # provider abstraction
├── locale/         # bd.ts, districts.ts, bd-fixtures.ts
├── quota/          # pacific.ts, inflight.ts, run-gate.ts
├── relations/      # keys.ts (FK ordering)
├── schema/         # parse.ts, ir.ts, parse-sql.ts, parse-prisma.ts
└── ui/             # Server components, data fetching

app/
├── api/
│   ├── generate/route.ts  # Main generation endpoint
│   ├── history/route.ts   # Save generation to history
│   └── account/route.ts   # Profile management
├── generate/page.tsx      # Workbench
├── history/page.tsx       # History list
└── ...

components/
├── ui/             # shadcn primitives
└── *.tsx           # Product components
```

### Key Design Decisions (Current)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | Next.js 16 App Router | Server Components, route handlers, streaming |
| Deployment | Cloudflare Workers (OpenNext) | Edge performance, Workers Paid for long runs |
| Database | Supabase Postgres | Free tier, RLS, auth integration |
| LLM | Gemini (`gemini-2.0-flash-lite`) | Column classification only; compliant API terms |
| Row Generation | Deterministic generators + BD locale | Cheap, reproducible, high row counts |
| FK Assignment | Post-generation code | Reliable; LLM only generates field values |
| Locale Repair | Code-based validation | Deterministic; catches LLM errors |
| Schema Storage | Never executed | Security: SQL is text only |

### Current Limitations

1. **Deploy drift**: Production Worker may lag `main` (secrets, routes, copy)
2. **Row ceiling**: Per-request caps in `limits.ts` (scaling toward 10k in hybrid plan)
3. **Cost**: Classification calls per table; monitor Gemini usage
4. **Quota**: 30 runs/day shared across all users
5. **Timezone**: Pacific reset confuses BD users
6. **No Caching**: Same schema regenerates from scratch

---

## Target Architecture

### System Context (Target)

```mermaid
graph TB
    subgraph Users
        DEV[BD Agency Developer]
        QA[QA Engineer]
        INTL[International User]
    end
    
    subgraph DeshiMock
        WEB[Next.js App<br/>Cloudflare Workers]
        CACHE[Schema Cache<br/>KV / Supabase]
    end
    
    subgraph External
        SUPA[Supabase<br/>Auth + Postgres]
        GEMINI[Google Gemini API<br/>Pay-as-you-go]
        POSTHOG[PostHog<br/>Analytics]
        SENTRY[Sentry<br/>Errors]
        PAYMENTS[SSLCommerz + Paddle]
    end
    
    DEV -->|Paste Schema| WEB
    QA -->|Paste Schema| WEB
    INTL -->|Paste Schema| WEB
    WEB -->|Auth, History, Credits| SUPA
    WEB -->|Classify Schema| GEMINI
    WEB <-->|Cache Mappings| CACHE
    WEB -->|Events| POSTHOG
    WEB -->|Errors| SENTRY
    WEB -->|Payments| PAYMENTS
```

### Hybrid Generation Architecture

The key architectural shift: **LLM classifies columns once; deterministic generators build rows**.

```mermaid
graph TB
    subgraph "Input"
        SCHEMA[User Schema<br/>SQL or Prisma]
    end
    
    subgraph "Parsing"
        PARSE[Parse to IR]
        HASH[Compute Schema Hash]
    end
    
    subgraph "Classification (LLM)"
        CACHE{Cache Hit?}
        LLM[Gemini API<br/>Classify Columns]
        HEURISTIC[Heuristic Fallback<br/>Regex Patterns]
        STORE[Store Mapping]
    end
    
    subgraph "Generation (Deterministic)"
        SEED[Seeded Faker]
        BD[BD Generators<br/>Names, Phones, Districts]
        FK[FK Assignment]
        REPAIR[Locale Repair]
    end
    
    subgraph "Output"
        EXPORT[SQL/JSON/CSV Export]
    end
    
    SCHEMA --> PARSE
    PARSE --> HASH
    HASH --> CACHE
    CACHE -->|Yes| BD
    CACHE -->|No| LLM
    LLM -->|Fail| HEURISTIC
    LLM --> STORE
    HEURISTIC --> STORE
    STORE --> BD
    BD --> SEED
    SEED --> FK
    FK --> REPAIR
    REPAIR --> EXPORT
```

### Semantic Classification

```mermaid
graph LR
    subgraph "Column"
        COL[emp_mobile VARCHAR]
    end
    
    subgraph "Semantic Types"
        BD_MOBILE[bd.mobile]
        BD_NAME[bd.name]
        BD_DIST[bd.district]
        BDT_AMT[bdt.amount]
        GEN_TEXT[generic.text]
    end
    
    subgraph "Generator"
        GEN["01712345678"]
    end
    
    COL -->|"LLM or Heuristic"| BD_MOBILE
    BD_MOBILE -->|"Seeded"| GEN
```

### Data Model (Target)

```mermaid
erDiagram
    auth_users ||--|| users : "id references"
    users ||--o{ user_schemas : "has many"
    users ||--o{ generation_history : "has many"
    users ||--o{ credits : "has many"
    users ||--o{ payments : "has many"
    user_schemas ||--o{ generation_history : "has many"
    user_schemas ||--o{ semantic_cache : "has many"
    
    users {
        uuid id PK
        text email
        text name
        text quota_tier
        timestamptz created_at
    }
    
    user_schemas {
        uuid id PK
        uuid user_id FK
        text schema_name
        text raw_sql
        text schema_hash
        timestamptz created_at
    }
    
    generation_history {
        uuid id PK
        uuid user_id FK
        uuid user_schema_id FK
        int rows_per_table
        text sql_export
        text json_export
        text csv_export
        int tokens_used
        numeric cost_usd
        timestamptz created_at
    }
    
    semantic_cache {
        uuid id PK
        text schema_hash
        jsonb column_mappings
        timestamptz created_at
        timestamptz expires_at
    }
    
    credits {
        uuid id PK
        uuid user_id FK
        int amount
        text source
        timestamptz created_at
    }
    
    payments {
        uuid id PK
        uuid user_id FK
        text provider
        text transaction_id
        numeric amount_bdt
        text status
        timestamptz created_at
    }
```

### Request Flow (Target)

```mermaid
sequenceDiagram
    participant U as User
    participant CF as Cloudflare<br/>(Turnstile + Rate Limit)
    participant A as /api/generate
    participant C as Semantic Cache
    participant G as Gemini API
    participant F as Generators<br/>(Faker + BD)
    participant S as Supabase
    participant PH as PostHog
    
    U->>CF: POST /api/generate
    CF->>CF: Verify Turnstile
    CF->>CF: Check rate limit
    CF->>A: Forward request
    A->>S: Verify session + quota
    S-->>A: OK, 45 runs left
    
    A->>A: Parse schema to IR
    A->>A: Hash schema
    A->>C: Check cache
    
    alt Cache Hit
        C-->>A: Column mappings
    else Cache Miss
        A->>G: Classify columns
        G-->>A: Mappings
        A->>C: Store mappings
    end
    
    A->>F: Generate 10k rows (seeded)
    F-->>A: Rows (< 2s)
    A->>A: Export formats
    
    A->>PH: Track event
    A->>S: Update quota, store if named
    A-->>U: Response
```

### Module Structure (Target)

```
src/
├── auth/           # Supabase client, RLS helpers
├── config/         # limits.ts, env.ts, copy.ts
├── export/         # format.ts, zip.ts, streaming.ts
├── generate/       # run.ts (orchestrates hybrid flow)
├── llm/            # NEW: provider.ts, gemini.ts, schemas.ts
├── semantics/      # NEW: types.ts, classify.ts, heuristics.ts, cache.ts
├── generators/     # NEW: registry.ts, bd.ts, generic.ts, seeded.ts
├── locale/         # bd.ts, districts.ts (enhanced validators)
├── quota/          # dhaka.ts, inflight.ts, run-gate.ts, credits.ts
├── relations/      # keys.ts (FK ordering)
├── schema/         # parse.ts, ir.ts, sanitize.ts
├── analytics/      # NEW: posthog.ts, events.ts
├── monitoring/     # NEW: sentry.ts, cost-tracker.ts
├── payments/       # NEW: sslcommerz.ts, paddle.ts
└── middleware/     # NEW: rate-limit.ts, turnstile.ts

app/
├── api/
│   ├── generate/route.ts
│   ├── history/route.ts
│   ├── payments/
│   │   ├── ipn/route.ts      # SSLCommerz webhook
│   │   └── paddle/route.ts   # Paddle webhook
│   └── admin/
│       └── credits/route.ts  # Admin credit panel
├── pricing/page.tsx           # NEW
├── privacy/page.tsx           # NEW
├── terms/page.tsx             # NEW
└── ...
```

### Key Design Decisions (Target)

| Decision | Choice | Rationale |
|----------|--------|-----------|
| LLM Provider | Google Gemini (billing) | Compliant, cost-effective, reliable |
| LLM Usage | Classification only | Reduces cost from $0.01→$0.001/run |
| Row Generation | Deterministic + seeded | 10k rows in <2s, reproducible |
| Caching | Schema hash → mappings | 80%+ cache hit for returning users |
| Timezone | Asia/Dhaka | Natural for BD users |
| Rate Limiting | Cloudflare + app-level | Defense in depth |
| Bot Protection | Turnstile | Non-intrusive CAPTCHA |
| Analytics | PostHog | Privacy-friendly, self-hostable |
| Errors | Sentry | Cloudflare Workers compatible |
| BD Payments | Manual → SSLCommerz | Low friction → automation |
| Intl Payments | Paddle | MoR handles tax/compliance |

---

## Architecture Decision Records

### ADR-001: Hybrid LLM Architecture

**Status:** Proposed

**Context:** Current architecture has LLM generate all row data, limiting to 100 rows and costing $0.01-0.12 per run.

**Decision:** Split into semantic classification (LLM, cached) and deterministic generation (Faker + locale code).

**Consequences:**
- ✅ 100x more rows (10k+)
- ✅ 10x lower cost per run
- ✅ Reproducible output with seeds
- ✅ Faster generation (<2s vs 8s)
- ⚠️ LLM still needed for classification
- ⚠️ New caching infrastructure needed

### ADR-002: Gemini as LLM provider

**Status:** Accepted

**Context:** A legacy third-party coding-plan API key was not licensed for multi-user public apps.

**Decision:** Switch to Google Gemini API with billing-enabled project.

**Consequences:**
- ✅ Compliant with provider terms
- ✅ Better documentation and support
- ✅ Free tier available for development
- ⚠️ Requires billing setup
- ⚠️ Different SDK (`@google/genai`)

### ADR-003: Dhaka Timezone for Quotas

**Status:** Proposed

**Context:** Current Pacific timezone reset is confusing for Bangladesh users.

**Decision:** Reset daily quotas at midnight Asia/Dhaka.

**Consequences:**
- ✅ Natural UX for target market
- ✅ Simple change in `src/quota/`
- ⚠️ Existing users see quota reset shift

### ADR-004: Per-User Quotas

**Status:** Proposed

**Context:** Current 30 runs/day is shared across all users.

**Decision:** Implement per-user quotas with tiers (Free: 50/day, Paid: 500/day).

**Consequences:**
- ✅ Fair resource distribution
- ✅ Enables monetization
- ✅ Survives traffic spikes
- ⚠️ Requires user tier tracking
- ⚠️ Migration needed for existing users

### ADR-005: Turnstile for Bot Protection

**Status:** Proposed

**Context:** No bot protection on auth or generation endpoints.

**Decision:** Add Cloudflare Turnstile to signup and generate forms.

**Consequences:**
- ✅ Blocks automated abuse
- ✅ Invisible to most humans
- ✅ Free with Cloudflare
- ⚠️ Requires client-side widget
- ⚠️ Graceful degradation needed

### ADR-006: SQL Never Executed

**Status:** Accepted (existing)

**Context:** User pastes SQL schemas; executing them would be a security disaster.

**Decision:** SQL is parsed as text only. No `execute_sql`, no direct DB queries with user input.

**Consequences:**
- ✅ No SQL injection possible
- ✅ Safe for agency NDAs
- ✅ Simple architecture
- ⚠️ Cannot validate schema against real DB

---

## Security Model

### Trust Boundaries

```mermaid
graph TB
    subgraph "Untrusted"
        USER[User Input<br/>Schema, Row Count]
        BROWSER[Browser]
    end
    
    subgraph "Edge (Semi-trusted)"
        CF[Cloudflare<br/>Rate Limit, Turnstile]
    end
    
    subgraph "Trusted"
        WORKER[Worker Runtime]
        SUPA[Supabase<br/>RLS Enforced]
    end
    
    subgraph "Secrets"
        ENV[Environment Variables<br/>API Keys]
    end
    
    USER -->|"Validated"| CF
    CF -->|"Filtered"| WORKER
    WORKER -->|"RLS"| SUPA
    ENV -.->|"Server Only"| WORKER
```

### Data Classification

| Data | Classification | Storage | Access |
|------|---------------|---------|--------|
| Schema text | User Content | Supabase | Owner only (RLS) |
| Generated rows | User Content | Supabase | Owner only (RLS) |
| Email | PII | Supabase | Owner only (RLS) |
| Password | Secret | Supabase Auth | Never exposed |
| API keys | Secret | Env vars | Server only |
| Analytics | Anonymized | PostHog | Aggregated |

---

## Deployment Architecture

### Current

```mermaid
graph LR
    subgraph "GitHub"
        REPO[Repository]
    end
    
    subgraph "CI"
        GHA[GitHub Actions<br/>Build + Test]
    end
    
    subgraph "Production"
        CF[Cloudflare Workers<br/>deshimock.drawtheme.com]
    end
    
    subgraph "Services"
        SUPA[Supabase<br/>Postgres + Auth]
        GEMINI[Gemini API]
    end
    
    REPO -->|Push| GHA
    GHA -->|Manual| CF
    CF --> SUPA
    CF --> GEMINI
```

### Target

```mermaid
graph LR
    subgraph "GitHub"
        REPO[Repository]
    end
    
    subgraph "CI/CD"
        GHA[GitHub Actions]
        PREVIEW[Preview Deploy<br/>pr-*.workers.dev]
        PROD[Production Deploy<br/>deshimock.com]
    end
    
    subgraph "Production"
        CF[Cloudflare Workers]
        KV[Cloudflare KV<br/>Cache]
    end
    
    subgraph "Services"
        SUPA[Supabase]
        GEMINI[Gemini API]
        PH[PostHog]
        SENTRY[Sentry]
    end
    
    REPO -->|PR| GHA
    GHA -->|Auto| PREVIEW
    REPO -->|Merge| GHA
    GHA -->|Auto| PROD
    PROD --> CF
    CF <--> KV
    CF --> SUPA
    CF --> GEMINI
    CF --> PH
    CF --> SENTRY
```

---

## Performance Characteristics

### Current

| Metric | Value | Constraint |
|--------|-------|------------|
| Generation time | 3-8s | LLM latency |
| Max rows | 100 | Token limit |
| Max tables | 8 | Token limit |
| Concurrent users | ~10 | App-wide quota |
| Cost per run | $0.01-0.12 | LLM tokens |

### Target

| Metric | Target | Approach |
|--------|--------|----------|
| Generation time | <2s | Deterministic generators |
| Max rows | 10,000 | No LLM per row |
| Max tables | 20 | Relaxed limit |
| Concurrent users | 1000+ | Per-user quotas |
| Cost per run | <$0.001 | Cached classification |
