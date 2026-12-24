-- 2026-12-24 · Stage 5b: the AI log also keeps the prompt version (spec 4.7.9). Still no request or answer text.
alter table public.ai_usage_log add column prompt_version int check (prompt_version > 0);
