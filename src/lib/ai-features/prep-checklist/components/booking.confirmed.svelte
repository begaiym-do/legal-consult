<script>
  // AI page 2 in the booking.confirmed slot: papers to bring, with ticks and the Kyrgyz version. Never advice.
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import DocumentUploads from '#lib/components/shared/DocumentUploads.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ data: Promise<any>, token: string }} */
  let { data, token } = $props();
  const { t } = useI18n();
  let ky = $state(false);
  /** @type {Record<number, boolean>} */
  let done = $state({});

  async function tick(item, value) {
    done[item.id] = value;
    const body = new FormData();
    body.set('id', String(item.id));
    body.set('done', String(value));
    const res = await fetch(`?/tick&t=${encodeURIComponent(token)}`, { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } }).catch(() => null);
    if (!res?.ok) done[item.id] = !value;
  }
</script>

{#await data}
  <p class="loading" role="status">{t('prep.loading')}</p>
{:then slot}
  {@const items = slot?.items ?? []}
  {#if slot}
    <section class="prep" aria-labelledby={items.length ? 'prep-t' : 'docs-t'}>
      {#if items.length}
      <div class="head">
        <AiBadge text={t('prep.byAi')} />
        <Button variant="ghost" size="s" onclick={() => (ky = !ky)}>{ky ? t('prep.showRu') : t('prep.showKy')}</Button>
      </div>
      <h2 id="prep-t">{t('prep.title')}</h2>
      <p class="lead">{t('prep.lead')}</p>
      {#if ky}<AiBadge kind="translated" />{/if}
      <ul>
        {#each items as item (item.id)}
          {@const checked = done[item.id] ?? item.done}
          <li>
            <label>
              <input type="checkbox" {checked} onchange={(e) => tick(item, e.currentTarget.checked)} />
              <span><span class="item">{ky && item.itemKy ? item.itemKy : item.item}</span>
                {#if (ky ? item.hintKy : item.hint)}<span class="hint">{ky ? item.hintKy : item.hint}</span>{/if}</span>
            </label>
          </li>
        {/each}
      </ul>
      {/if}
      <DocumentUploads documents={slot.documents ?? []} action={`t=${encodeURIComponent(token)}`}
        openHref={(id) => `/book/done/file?t=${encodeURIComponent(token)}&id=${encodeURIComponent(id)}`} />
      <p class="lead">{t('prep.missing')}</p>
    </section>
  {/if}
{/await}

<style>
  .prep { width: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4) var(--space-5); border-radius: var(--radius-xl); background: var(--surface); border: 1px solid var(--ai-line); }
  .head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-2); }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  .lead, .loading { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  ul { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: var(--space-2); }
  label { display: flex; gap: var(--space-3); align-items: flex-start; min-height: var(--tap-min); cursor: pointer; }
  input { width: 22px; height: 22px; margin-top: 2px; flex: none; accent-color: var(--check-color); }
  .item { display: block; font-weight: 600; }
  .hint { display: block; font-size: var(--fs-small); color: var(--muted); }
</style>
