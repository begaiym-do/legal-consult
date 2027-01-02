<script>
  // Law search in the lawyer's room (approved sketch A2, mockup AiLawyerRoom): the AI suggests acts on
  // cbd.minjust.gov.kg, each card with a link. 'To document' adds the link to the client's law block (addLaw);
  // the text of the article is never inserted. AI off or no answer: words to search by hand and the Minjust site.
  import { deserialize } from '$app/forms';
  import AiUnavailable from '#lib/components/shared/AiUnavailable.svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import TextField from '#lib/components/ui/TextField.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ room: any, onchanged: () => void }} */
  let { room, onchanged } = $props();
  const { t } = useI18n();
  let query = $state('');
  let busy = $state(false);
  let errorKey = $state('');
  /** @type {{ cards: Array<{ title: string, about: string, url: string }>, keywords: string[] } | null} */
  let hints = $state(null);
  let off = $state(false);
  let adding = $state('');
  const added = $derived(new Set(room.laws.map((l) => l.url)));

  /** @param {string} action @param {Record<string, string>} fields */
  async function post(action, fields) {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.set(k, v);
    const res = await fetch(`?/${action}`, { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
    return deserialize(await res.text());
  }

  /** @param {SubmitEvent} e */
  async function search(e) {
    e.preventDefault();
    if (!query.trim()) return;
    busy = true;
    errorKey = '';
    try {
      const result = await post('lawHints', { query });
      if (result.type === 'success') {
        const d = /** @type {any} */ (result.data);
        hints = d.hints;
        off = Boolean(d.off);
      } else {
        errorKey = (result.type === 'failure' && /** @type {any} */ (result.data)?.error) || 'error.generic';
      }
    } catch {
      errorKey = 'error.generic';
    }
    busy = false;
  }

  /** @param {string} url */
  async function toDocument(url) {
    adding = url;
    try {
      const result = await post('addLaw', { url });
      errorKey = result.type === 'success' ? '' : (result.type === 'failure' && /** @type {any} */ (result.data)?.lawError) || 'error.generic';
    } catch {
      errorKey = 'error.generic';
    }
    adding = '';
    onchanged();
  }
</script>

<section class="card" aria-labelledby="law-hints-title">
  <div class="head"><h2 id="law-hints-title">{t('lawSearch.title')}</h2><AiBadge text={t('lawSearch.badge')} /></div>
  <form onsubmit={search}>
    <div class="field"><TextField label={t('lawSearch.label')} name="query" bind:value={query} placeholder={t('lawSearch.placeholder')} maxlength={200} /></div>
    <div class="send"><Button variant="strong" type="submit" icon="search" disabled={busy || !query.trim()}>{t(busy ? 'lawSearch.searching' : 'lawSearch.submit')}</Button></div>
  </form>

  {#if off}<AiUnavailable />{/if}
  {#if hints}
    {#each hints.cards as card (card.url)}
      <article class="hint">
        <AiBadge text={t('lawSearch.cardBadge')} />
        <h3>{card.title}</h3>
        {#if card.about}<p class="about">{card.about}</p>{/if}
        <div class="actions">
          <Button variant="secondary" size="s" iconEnd="external" href={card.url} target="_blank" rel="noopener noreferrer">{t('lawSearch.open')}</Button>
          <Button variant="outline" size="s" disabled={Boolean(adding) || added.has(card.url)} onclick={() => toDocument(card.url)}>
            {t(added.has(card.url) ? 'lawSearch.added' : 'lawSearch.toDocument')}
          </Button>
        </div>
      </article>
    {:else}
      <p class="muted">{t('lawSearch.nothing')}</p>
    {/each}
  {/if}
  <!-- the button to the Minjust site is already at the bottom of the law panel -->
  {#if hints?.keywords?.length}
    <div class="manual">
      <p class="muted">{t('lawSearch.keywords')}</p>
      <ul class="words">{#each hints.keywords as word}<li>{word}</li>{/each}</ul>
    </div>
  {/if}
  {#if errorKey}<Notice tone="danger">{t(errorKey)}</Notice>{/if}
  <p class="note">{t('lawSearch.check')}</p>
</section>

<style>
  /* sits inside the law panel card: a block with a line under it, not a second card */
  .card { padding-bottom: var(--space-4); border-bottom: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-3); }
  .head { display: flex; align-items: center; justify-content: space-between; gap: var(--space-2); }
  h2 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-body); font-weight: 700; }
  form { display: flex; gap: var(--space-2); align-items: flex-end; flex-wrap: wrap; }
  .field { flex: 1 1 240px; min-width: 0; }
  .hint { padding: var(--space-3); border-radius: var(--radius-m); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
  h3 { margin: 0; font-family: var(--font-ui); font-size: var(--fs-note); font-weight: 700; }
  .about { margin: 0; font-size: var(--fs-note); color: var(--muted); line-height: 1.45; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); margin-top: 4px; }
  .manual { display: flex; flex-direction: column; gap: var(--space-2); align-items: flex-start; }
  .words { margin: 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
  .words li { padding: 4px 10px; border-radius: var(--radius-pill); background: var(--surface-2); font-size: var(--fs-xs); }
  .muted { margin: 0; color: var(--muted); font-size: var(--fs-note); }
  .note { margin: 0; font-size: var(--fs-xs); color: var(--muted); line-height: 1.4; }
</style>
