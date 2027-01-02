<script>
  // Password rules under the field (ClientSignup, ClientResetNew): ○ not checked yet, ✓ done, ✕ not done.
  // The same rules decide on the server (logic/password-rules.js).
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';
  import { PASSWORD_RULES, checkPasswordRules } from '#lib/logic/password-rules.js';

  /** @type {{ password: string, email?: string, showFailed?: boolean }} showFailed — mark unmet rules with ✕ */
  let { password, email = '', showFailed = false } = $props();
  const { t } = useI18n();
  const result = $derived(checkPasswordRules(password, email));
  const texts = { length: () => t('auth.rules.length', { min: business.passwordMinLength }), mix: () => t('auth.rules.mix'), notEmail: () => t('auth.rules.notEmail') };
</script>

<ul class="rules">
  {#each PASSWORD_RULES as rule (rule)}
    {@const ok = password !== '' && result[rule]}
    {@const failed = !ok && showFailed}
    <li class:ok class:failed>
      <span aria-hidden="true">{ok ? '✓' : failed ? '✕' : '○'}</span>
      {texts[rule]()}<span class="sr">{' — '}{ok ? t('auth.rules.done') : t('auth.rules.notDone')}</span>
    </li>
  {/each}
</ul>

<style>
  .rules { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--fs-small); color: var(--muted); }
  li { display: flex; gap: var(--space-2); }
  .ok { color: var(--accent); }
  .failed { color: var(--danger); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
</style>
