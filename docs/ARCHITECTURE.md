# Architecture Roadmap — Phases 2 through 5

Phase 1 was deliberately built so every later phase is an *addition*, not a
rewrite. This document explains the extension points already in place and
what free-tier options exist for each future phase.

## Why Phase 1 already supports this

- **One source of truth for a lead.** `leads`, `lead_notes`, and
  `lead_activity` in Supabase, exposed through `/api/leads/**`. Any future
  system — a CRM UI, a chatbot, a voice agent — reads and writes through
  these same tables/APIs instead of inventing a parallel data store.
- **`lead_activity` is already an append-only, typed event log** (`created`,
  `status_changed`, `note_added`, `call_logged`, `voice_agent_call`, …).
  A CRM pipeline view or an AI agent's "what happened with this lead"
  memory can both be built directly on top of it.
- **`webhook_logs`** already records every outbound automation attempt with
  the full payload, response, and success flag — this is the audit trail
  n8n, WhatsApp, or a future multi-agent system will rely on for retries
  and debugging.
- **`voice_agent_call_status`** on the `leads` table and the `voice_agent_call`
  activity type exist now, unused, specifically so Phase 4 doesn't need a
  schema migration to slot in.
- **Every admin API route already checks `requireAdmin()` independently** of
  the page-level check, so adding new automation that calls these APIs on
  a service-role or scoped basis is a matter of adding a new auth path,
  not restructuring existing ones.

## Phase 2 — CRM, Lead Pipeline, Tasks, Lead Scoring, Email, n8n

- **Pipeline / Kanban view**: a new `/admin/pipeline` page grouping the
  existing `leads` table by `status` — no new tables needed.
- **Tasks**: add a `lead_tasks` table (`lead_id`, `admin_id`, `due_at`,
  `body`, `done`) — same shape as `lead_notes`, same RLS pattern (deny-all,
  service-role only).
- **Lead scoring**: add a `score` integer column to `leads` plus a
  `lead_scoring_rules` table; compute score either in the `POST /api/leads`
  handler (rule-based, free) or via a scheduled n8n workflow calling a free
  LLM (see Phase 3) to score qualitative fields like `career_goal`/`message`.
- **Email sequences**: Resend's free tier (100/day) covers low-volume
  nurture sequences; trigger from n8n on a schedule, reading due leads via
  `GET /api/leads?status=follow_up`.
- **n8n**: already wired via `N8N_LEAD_WEBHOOK_URL` +
  `n8n/lead-webhook-example.json`. Phase 2 mostly means adding more nodes
  to that same workflow (WhatsApp send, Slack notify, scoring call) rather
  than new infrastructure.

## Phase 3 — AI Career Counsellor Chat, OpenRouter, Memory, Knowledge Base

- **OpenRouter** ([openrouter.ai](https://openrouter.ai)) offers several
  genuinely free models (e.g. Llama/Gemini/DeepSeek free variants, subject
  to change — check their model list) behind one OpenAI-compatible API,
  which is why it's the right free-tier choice here over a single-vendor
  API.
- **Chat widget**: a client component + a new `POST /api/chat` route
  (streaming) calling OpenRouter server-side (key never exposed to the
  browser, same pattern as the Supabase service-role key today).
- **Memory**: a `chat_sessions` + `chat_messages` table pair, keyed by a
  browser-generated session id (reuse the `session_id` pattern already in
  `analytics_events`); optionally linked to a `lead_id` once the visitor
  identifies themselves.
- **Knowledge base / FAQ agent**: start by grounding the system prompt in
  `src/data/site-content.ts` directly (it's already the single source of
  truth for facts) before reaching for a vector DB — Supabase's `pgvector`
  extension is free on the same project if/when embeddings-based retrieval
  is actually needed.

## Phase 4 — AI Voice Agent (Telugu / English / Hindi), Human Handoff

This is the one phase that cannot be made fully free — be upfront about
that with stakeholders early:

| Component | Free-tier option | Notes |
|---|---|---|
| LLM reasoning | OpenRouter free models | Same as Phase 3 |
| Speech-to-text | Free tiers exist (varies by provider) but are usually capped/rate-limited | Fine for a pilot, not for volume |
| Text-to-speech (incl. Telugu/Hindi) | Limited free tiers; quality/language coverage varies | Evaluate per-language before committing |
| **Telephony (placing/receiving calls)** | **No free option** | Twilio/Exotel/Plivo all charge per minute — budget for this explicitly |

**Architecture that plugs in without a rewrite:** a `POST
/api/voice/webhook` route (telephony-provider-agnostic payload shape),
writing every call to `lead_activity` as `voice_agent_call` with a JSON
`details` blob (transcript, summary, duration, outcome), and updating
`leads.voice_agent_call_status`. Human handoff = a `call_status` value of
`"handoff_requested"` that surfaces as a filter in `/admin/leads`, reusing
the exact filter UI already built in Phase 1.

## Phase 5 — Business Development Operating System

Mostly a composition and reporting layer over what already exists:

- **Multi-agent coordination**: each "agent" (chat, voice, WhatsApp,
  scoring) is just another authenticated writer to the same `leads` /
  `lead_activity` tables — the append-only activity log is what lets a
  human review what every agent did, in order, in one place.
- **Dashboards/reports**: extend `GET /api/analytics/summary` (already
  aggregates by day/status/domain) with additional grouped queries rather
  than a new analytics system.
- **Documentation**: this file plus `README.md` are the living spec —
  update both as each phase actually ships, rather than maintaining a
  separate design doc that drifts from the code.
