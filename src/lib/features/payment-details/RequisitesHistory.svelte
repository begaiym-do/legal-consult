<script>
  // Change history (sketch approved 2026-12-29): every save, newest first: when, who, what was and what became.
  // Read only: the database lets nobody change or delete these lines.
  import site from '#config/site.js';
  import Button from '#lib/components/ui/Button.svelte';
  import { changes, groupAccount } from '#lib/logic/requisites.js';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';
  import RequisitesSection from './RequisitesSection.svelte';

  /**
   * @type {{ items: { at: string, byLawyer: boolean, before: import('#lib/logic/requisites.js').Requisites | null,
   *   after: import('#lib/logic/requisites.js').Requisites }[], more: boolean }}
   */
  let { items, more } = $props();
  const { t, lang } = useI18n();
  // labels shared with the page and the client's card; the rest are requisites.field.<name>
  const LABELS = { recipient: 'requisites.recipient', showBank: 'requisites.bank.title', showPhone: 'requisites.phone' };
  const shown = (field, v) => {
    if (typeof v === 'boolean') return t(v ? 'requisites.history.on' : 'requisites.history.off');
    if (!v) return t('requisites.history.none');
    return field === 'account' ? groupAccount(v) : v;
  };
  const when = (at) => `${formatDate(new Date(at), lang())}, ${formatTime(new Date(at), lang())}`;
  const who = (item) => (item.byLawyer ? site.lawyerName[lang()] ?? site.lawyerName.ru : t('requisites.history.install'));
</script>

<RequisitesSection id="req-history" title={t('requisites.history.title')} lead={t('requisites.history.lead')}>
  {#if items.length}
    <ol class="list">
      {#each items as item (item.at)}
        {@const diff = changes(item.before, item.after)}
        <li>
          <p class="when">{when(item.at)} <span class="who">· {who(item)}</span></p>
          <dl class="chg">
            {#if !item.before}
              <dt>{t('requisites.title')}</dt>
              <dd>{t(item.after.isExample ? 'requisites.history.firstExample' : 'requisites.history.firstReal')}</dd>
            {:else}
              {#each diff as d (d.field)}
                <dt>{t(LABELS[d.field] ?? `requisites.field.${d.field}`)}</dt>
                <dd><s>{shown(d.field, d.before)}</s><span class="arrow" aria-hidden="true">→</span>{shown(d.field, d.after)}</dd>
              {/each}
            {/if}
          </dl>
        </li>
      {/each}
    </ol>
    {#if more}<Button variant="secondary" href="?history=all#req-history">{t('requisites.history.more')}</Button>{/if}
  {:else}
    <p class="empty">{t('requisites.history.empty')}</p>
  {/if}
</RequisitesSection>

<style>
  .list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; }
  li { padding: var(--space-3) 0; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-2); }
  li:first-child { border-top: 0; padding-top: 0; }
  .when { margin: 0; font-weight: 600; }
  .who { color: var(--muted); font-weight: 400; }
  .chg { margin: 0; display: grid; grid-template-columns: minmax(120px, 190px) 1fr; gap: var(--space-1) var(--space-3); font-size: var(--fs-note); }
  dt { color: var(--muted); }
  dd { margin: 0; overflow-wrap: anywhere; }
  s { color: var(--muted); }
  .arrow { color: var(--muted); padding: 0 6px; }
  .empty { margin: 0; color: var(--muted); }
  @media (max-width: 480px) { .chg { grid-template-columns: 1fr; } dd { margin-bottom: var(--space-2); } }
</style>
