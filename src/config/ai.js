// Claude models and AI settings. Edited by the developer (Claude Code), not by the site owner.
// Models live only here (rule 15 in CLAUDE.md). Re-checked on 2026-12-24: the newest Sonnet is claude-sonnet-5-6 (spec said 5-5, same price).

export default {
  models: {
    // shorten text, translate captions, transcript labels, request triage
    fast: 'claude-haiku-5-5',
    // summary, document draft, client card, receipt reading
    careful: 'claude-sonnet-5-6'
  },
  // Speech recognition language: Russian only (decision of 8 December 2026)
  speechLanguage: 'ru',
  // Max AI response length, tokens
  maxOutputTokens: 2000,
  // Price per 1 million tokens, USD (input, output), for the cost in ai_usage_log.
  // Checked on docs.claude.com on 2026-12-24; update together with the models.
  prices: {
    'claude-haiku-5-5': { input: 0.1, output: 0.5 },
    'claude-sonnet-5-6': { input: 2, output: 10 }
  },
  // Price of one web search (law-hints searches cbd.minjust.gov.kg), USD: 10 $ per 1000 searches.
  // Check on docs.claude.com before switching law-hints on.
  webSearchUsd: 0.01,
  // How many times the model may continue a long search (pause_turn) before the answer is given up
  maxSearchResumes: 2,
  // How much the model thinks: low is enough for short texts and lists.
  effort: 'low',
  // Max wait for one AI answer, ms. After that the page goes on without AI.
  timeoutMs: 30000,
  // Default monthly AI budget, USD. 0 = AI is never called until the lawyer sets an amount.
  defaultMonthlyBudgetUsd: 0
};
