<script>
  // AI page 6 in the cabinet.requests slot: new requests (urgent first, as the AI suggests, or by booking time)
  // and the card of the chosen one. Labels Repeat client and debts come from the database, never from AI.
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';
  import RequestCard from './RequestCard.svelte';

  /** @type {{ data: Promise<{ requests: any[] } | null> }} */
  let { data } = $props();
  const { t, lang } = useI18n();
  let order = $state('ai');
  let chosen = $state(/** @type {string | null} */ (null));
  const byTime = (list) => [...list].sort((a, b) => String(a.bookedAt).localeCompare(String(b.bookedAt)));
</script>

{#await data then slot}
  {#if slot}
    {@const list = order === 'ai' ? slot.requests : byTime(slot.requests)}
    {@const current = list.find((r) => r.id === chosen) ?? list[0]}
    <section class="inbox" aria-labelledby="inbox-t">
      <div class="head">
        <div>
          <h2 id="inbox-t">{t('triage.title')}</h2>
          <p class="lead">{t('triage.lead')}</p>
        </div>
        <AiBadge text={t('triage.byAi')} />
      </div>
      {#if list.length}
        <SegmentedControl label={t('triage.sort')} bind:value={order}
          options={[{ value: 'ai', label: t('triage.sortAi') }, { value: 'time', label: t('triage.sortTime') }]} />
        <div class="cols">
          <ul class="list">
            {#each list as r (r.id)}
              <li>
                <button type="button" class:on={current?.id === r.id} aria-pressed={current?.id === r.id} onclick={() => (chosen = r.id)}>
                  <span class="row"><strong>{r.name}</strong><span class="when">{formatDate(new Date(r.startsAt), lang())} · {formatTime(new Date(r.startsAt), lang())}</span></span>
                  <span class="chips">
                    {#if r.urgency === 'high'}<Chip tone="danger">{t('triage.urgent')}</Chip>{/if}
                    {#if r.topic}<Chip tone="ai">{r.topic}</Chip>{/if}
                    {#if r.repeat}<Chip tone="info">{t('triage.repeat')}</Chip>{/if}
                  </span>
                  <span class="text">{r.problem}</span>
                </button>
              </li>
            {/each}
          </ul>
          {#if current}<RequestCard r={current} />{/if}
        </div>
      {:else}
        <p class="lead">{t('triage.empty')}</p>
      {/if}
    </section>
  {/if}
{/await}

<style>
  .inbox { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-5); border-radius: var(--radius-xl); background: var(--surface-2, var(--surface)); border: 1px solid var(--ai-line); }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); align-items: flex-start; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  .lead { margin: 4px 0 0; color: var(--muted); font-size: var(--fs-small); }
  .cols { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: var(--space-4); align-items: start; }
  .list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-2); }
  .list button { width: 100%; text-align: left; display: flex; flex-direction: column; gap: 6px; padding: var(--space-3) var(--space-4); border-radius: var(--radius-m); border: 1px solid var(--line); background: var(--surface); color: var(--text); font: inherit; cursor: pointer; min-height: var(--tap-min); }
  .list button.on { border-color: var(--primary); box-shadow: inset 0 0 0 1px var(--primary); }
  .row { display: flex; justify-content: space-between; gap: var(--space-2); flex-wrap: wrap; }
  .when { color: var(--muted); font-size: var(--fs-small); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .text { font-size: var(--fs-small); color: var(--muted); display: -webkit-box; -webkit-line-clamp: 2; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  @media (max-width: 900px) { .cols { grid-template-columns: 1fr; } }
</style>
