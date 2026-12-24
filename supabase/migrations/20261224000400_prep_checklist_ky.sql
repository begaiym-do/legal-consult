-- 2026-12-24 · Stage 5b: «Что подготовить» keeps the hint and the Kyrgyz version made by AI («Показать на кыргызском»).
alter table public.prep_checklist
  add column hint text check (char_length(hint) <= 300),
  add column item_ky text check (char_length(item_ky) <= 300),
  add column hint_ky text check (char_length(hint_ky) <= 300);
