// Claude models and AI settings. Edited by the developer (Claude Code), not by the site owner.
// Models live only here (rule 15 in CLAUDE.md). Re-check model names on docs.claude.com before AI stages.

export default {
  models: {
    // shorten text, translate captions, transcript labels, request triage
    fast: 'claude-haiku-5-5',
    // summary, document draft, client card, receipt reading
    careful: 'claude-sonnet-5-5'
  },
  // Speech recognition language: Russian only (decision of 8 December 2026)
  speechLanguage: 'ru',
  // Max AI response length, tokens
  maxOutputTokens: 2000,
  // Default monthly AI budget, USD. 0 = AI is never called until the lawyer sets an amount.
  defaultMonthlyBudgetUsd: 0
};
