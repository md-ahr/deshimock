---
name: deshimock-generate
description: Local schema IR, per-table Gemini rows, and SQL, JSON, and CSV export for DeshiMock. Use when implementing schema ingest, model calls, relational rows, or exports.
---

# Generate

Read the `bd-locale` rule. Do not paste `docs/PRD.md` into prompts.

## Pipeline

1. Parse `CREATE TABLE` or Prisma locally into a compact IR: tables, columns, nullability, primary keys, foreign keys. Gemini never receives the raw paste.
2. Assign primary keys in code (sequential integers or UUIDs). Attach the parent keys each child table may use.
3. One `generateContent` per table, in parallel, through the `deshimock-gemini` skill. Each call gets that table's IR, the row count, and those parent keys.
4. Validate locally: phone, NID, district, address, not-null, foreign keys. Overwrite keys in code. Repair by code, not by a second prompt.
5. Export PostgreSQL `INSERT` statements, a JSON array, and one CSV per table. Quote fields that contain commas, quotes, or newlines. A multi-table CSV download is a `.zip` from `src/export/zip.ts` (`fflate`). `csv_export` stores `{ "table_name": "csv text" }`. `POST /api/generate` does not insert that row. `POST /api/history` does, after the user names the schema.

## Model I/O

- Instruction is one line: `Return only the JSON value.` Bangladesh checks run in `repairRow`, not in a second prompt.
- User payload is one table's IR, the row count, and allowed parent keys. No raw SQL or Prisma.
- `responseMimeType: application/json`. No markdown fences, explanations, or echoed schema.
- `maxOutputTokens` 8192 per table. Default 20 rows. Max 100 per table. Max 8 tables. Abort each call at 6 seconds.
- Do not resend history rows or call Gemini for a re-download.

```json
{"table":"employees","rows":[{"id":1,"name":"Fatema Akter","mobile":"01712345678","district":"Dhaka"}]}
```
