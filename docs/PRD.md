# Product Requirements Document: BD-Localized Mock Data Generator

**Product:** DeshiMock  
**Document type:** Software requirements analysis  
**Environment:** Zero-cost serverless

## 1. Executive summary

This document outlines the software requirements for a highly localized, AI-powered mock data generator tailored for the Bangladesh (BD) software development market. The primary objective is to allow developers to generate context-accurate relational data (for example, Bengali names, local districts, BDT currency, and +880 phone formats) by pasting their raw database schema.

Designed to be built and operated by a solo developer using AI assistance (Cursor), the architecture relies on zero-cost serverless tiers (Vercel, Supabase, and the Google Gemini API) so the product stays viable without infrastructure debt.

## 2. Problem statement and market gap

**The core friction:** Local software agencies in Bangladesh waste significant billable hours manually creating staging data for client demonstrations (ERP, HRMS, and POS systems). Existing global tools (Mockaroo, Snaplet) default to Western data formats and require tedious manual column-to-type mapping.

### Target user needs

- **Zero configuration.** Users refuse to map column types via complex UI dropdowns. They need a paste-schema-and-go workflow.
- **Data authenticity.** Staging environments must pass strict local validation rules (for example, 11-digit mobile numbers starting with 017, 019, or 018, and national ID formats).
- **Relational integrity.** Generated rows must maintain foreign-key relationships (for example, user IDs must correctly map to order records).

## 3. User personas

### The agency backend developer (primary)

Builds ERPs in Laravel or Next.js/Node. Needs to populate a PostgreSQL database with 500 rows of employee data to test dashboard pagination and search filters before Friday's client demo.

### The QA engineer (secondary)

Needs to test edge cases. Requires data that specifically includes empty fields (nulls), extremely long Bengali names, and varying district locations so the UI does not break.

## 4. Non-functional requirements

### Performance and latency

Schema parsing and generation of up to 100 rows per table must complete in under 8 seconds. The UI must display a loading skeleton and progress state to prevent user drop-off.

### Operational cost constraints

The application infrastructure must operate entirely on free tiers. The LLM integration must use Gemini 3 Flash (`gemini-3-flash-preview`) on the free tier. The app must stay inside the caps in section 8, which are tighter than the shared project quota.

### Security and privacy

The system must never execute the provided SQL on a real database. It acts purely as a text parser. API keys must be stored in server-side environment variables. On the free tier, Google may use prompts to improve its products, so the model receives only the compact schema IR, never the raw paste, credentials, or prior exports.

### Availability and scalability

Hosted on Vercel's edge network, the frontend must maintain 99.9% uptime. The serverless API routes must scale automatically to handle concurrent users.

## 5. Functional requirements

The following table defines the core capabilities the system must possess to satisfy the MVP requirements for local BD developers.

| Req ID | Feature | Description |
| --- | --- | --- |
| FR-01 | Schema ingestion | The system shall accept raw textual inputs of SQL (`CREATE TABLE` statements) and Prisma schemas via a single text area. |
| FR-02 | AI parsing engine | The backend shall use the Gemini API to parse the schema, identify column semantic meaning, and infer data types and relationships. |
| FR-03 | BD context generation | The system shall generate context-accurate data: Bengali names (Latin script), BD mobile numbers (+880), real districts (Dhaka, Sylhet, and others), and local dummy addresses. |
| FR-04 | Relational integrity | When multiple tables are provided, the system shall assign primary keys sequentially (or UUIDs) and correctly map foreign keys across tables without hallucinating orphaned IDs. |
| FR-05 | Multi-format export | The system shall format the output and provide direct download options for `.sql` (`INSERT` statements), `.json` arrays, and `.csv`. One CSV file per table. A multi-table run downloads as a `.zip` of those files. Fields that contain commas, quotes, or newlines are quoted. CSV is built from the generated rows, not from another model call. |
| FR-06 | User authentication | Users shall be able to register and log in using email and password via Supabase Auth to save their generation history. |

## 6. System architecture and tech stack

The application follows a lightweight, serverless architecture optimized for rapid deployment using Cursor AI.

| Layer | Technology choice | Rationale and free-tier benefit |
| --- | --- | --- |
| Frontend / UI | Next.js 16+, Tailwind CSS | Rapid component generation via Cursor. Vercel Hobby tier provides free edge hosting and bandwidth. |
| API / backend | Next.js route handlers | No separate backend server needed. Secures API keys and handles the prompt-engineering payload. |
| AI engine | Gemini 3 Flash API (`gemini-3-flash-preview`) | Free tier for this model. Input limit 1,048,576 tokens and output limit 65,536, including thinking tokens. Live RPM, TPM, and RPD are per Google project and must be read in AI Studio, not hardcoded. |
| Database and auth | Supabase (PostgreSQL) | Free tier includes 500 MB storage and 50k monthly active users. Replaces complex DevOps auth flows. |

## 7. Core data schema (Supabase)

The schema stores two different things for a signed-in user:

- `user_schemas` stores the pasted schema so a returning user can re-run a setup without pasting it again.
- `generation_history` stores each completed run so the user can reopen it and download the `.sql`, `.json`, and `.csv` exports again without another Gemini call.

`users.id` is the Supabase Auth user id. The app does not store passwords. UUIDs are used to prevent ID enumeration. Deleting a user or a saved schema deletes the history that belongs to it. A user can read and insert only their own rows.

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  schema_name TEXT NOT NULL, -- e.g., "HRMS Core Tables"
  raw_sql TEXT NOT NULL,     -- The raw pasted text. Never executed.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE generation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_schema_id UUID NOT NULL REFERENCES user_schemas(id) ON DELETE CASCADE,
  rows_per_table INTEGER NOT NULL, -- requested count, up to 100
  sql_export TEXT NOT NULL,        -- INSERT statements (FR-05)
  json_export TEXT NOT NULL,       -- JSON arrays (FR-05)
  csv_export TEXT NOT NULL,        -- JSON object: table name -> CSV text (FR-05)
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 8. Gemini API production boundaries

These caps are DeshiMock policy. They keep a free-tier preview model inside the 8-second budget and stop one user from exhausting the shared project quota. Google's RPM, TPM, and RPD are whatever AI Studio shows for the project. Requests per day reset at midnight Pacific time. A `429 RESOURCE_EXHAUSTED` means a quota was hit.

| Boundary | Limit |
| --- | --- |
| Who can call | Signed-in users only. One generation in flight per user. 20 successful generations per user per Pacific day. |
| Model | `gemini-3-flash-preview` only. If the model is missing, fail the request. Do not fall back to another model. |
| Input | Compact IR only, from at most 100 KB of pasted schema. Maximum 8 tables per run. No raw SQL, Prisma source, history rows, prompts, or exports are sent back. |
| Output | The response body is the JSON value and nothing else. `responseSchema` required. No markdown, labels, or explanation. `includeThoughts: false`. Discard any thought parts. Thinking level `minimal` (the lowest this model allows). Temperature 0. `maxOutputTokens` 8192 per table. Default 20 rows, maximum 100. |
| Call shape | One `generateContent` per table, in parallel, no tools, search, grounding, or code execution. Abort each call at 6 seconds so the run finishes within 8. |
| Failure | One retry on `429` or `503`, after `Retry-After` when present. If the body is not exactly the schema JSON, or a thought or extra text is mixed in, fail the run. A safety block or a second failure also ends the run. No repair prompt. |
| Logging | Do not log the API key, prompt, IR, or raw model response. Return rows and export text only. |
| History | A re-download of `generation_history` must not call Gemini. |
