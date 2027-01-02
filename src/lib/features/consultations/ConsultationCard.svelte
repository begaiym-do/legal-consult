<script>
  // One consultation in the list: time, length, day, client, topic, status and the lawyer's actions.
  // The "send in WhatsApp" button makes a new room code on the server (the old code is only stored as a hash).
  import { enhance } from '$app/forms';
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import CancelDialog from './CancelDialog.svelte';
  import MoveDialog from './MoveDialog.svelte';
  import { formatDate, formatTime, relativeDay } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ item: { id: string, startsAt: string, minutes: number, topic: string, status: string, slug: string,
   *   docUrl: string | null, bookedBy: string, client: { name: string } }, origin: string, past?: boolean,
   *   extra?: import('svelte').Snippet<[any]> }}
   * extra(item): more under the card's head (stage 9, past: the summary status and 'Results'; stage 12, upcoming: the AI gist)
   */
  let { item, origin, past = false, extra } = $props();
  const { t, lang } = useI18n();
  let copied = $state(false);
  let moving = $state(false);
  let cancelling = $state(false);
  // Only a consultation that has not started can be moved or cancelled (the database checks it too).
  const changeable = $derived(item.status === 'scheduled' || item.status === 'waiting');
  let busy = $state('');
  const at = $derived(new Date(item.startsAt));
  const day = $derived(relativeDay(at));
  
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${origin}/room/${item.slug}`);
      copied = true;
      setTimeout(() => (copied = false), 2000);
    } catch {
      copied = false;
    }
  }
  /** @param {string} which */
  const submitting = (which) => () => { busy = which; return async ({ update }) => { await update({ reset: false }); busy = ''; }; };
</script>

{#if past}
  <article class="card past">
    <span class="time">{formatTime(at, lang())}</span>
    <div class="who">
      <span class="date">{formatDate(at, lang())}</span>
      <span class="name">{item.client.name}{#if item.topic}{' · '}{item.topic}{/if}</span>
    </div>
    <Chip tone="done">{t('status.done')}</Chip>
    {@render extra?.(item)}
    {#if item.docUrl}
      <Button variant="secondary" icon="file" href={item.docUrl} target="_blank" rel="noopener noreferrer">{t('consultations.openDoc')}</Button>
    {/if}
  </article>
{:else}
  <article class="card">
    <div class="head">
      <div class="when">
        <span class="time">{formatTime(at, lang())}</span>
        <span class="len">{t('consultations.minutes', { count: item.minutes })}</span>
      </div>
      <div class="who">
        <span class="date">{formatDate(at, lang())}{#if item.bookedBy === 'client'}{' · '}{t('consultations.bookedByClient')}{/if}</span>
        <span class="name">{item.client.name}</span>
        {#if item.topic}<span class="topic">{item.topic}</span>{/if}
      </div>
      <Chip tone={day === 'today' ? 'today' : 'soon'}>{t(day === 'today' ? 'status.today' : 'status.soon')}</Chip>
    </div>
    {#if extra}<div class="extra">{@render extra(item)}</div>{/if}
    <div class="actions">
      <Button variant={day === 'today' ? 'strong' : 'outline'} icon="login" href="/cabinet/consultations/{item.id}/room">{t('consultations.enterRoom')}</Button>
      <Button variant="secondary" icon={copied ? 'check' : 'copy'} onclick={copyLink}>
        {copied ? t('ui.copied') : t('consultations.copyLink')}
      </Button>
      <form method="POST" action="?/resend" use:enhance={submitting('resend')}>
        <input type="hidden" name="id" value={item.id} />
        <Button variant="secondary" icon="message" type="submit" disabled={!!busy}>{t('consultations.sendWhatsapp')}</Button>
      </form>
      <form method="POST" action="?/account" use:enhance={submitting('account')}>
        <input type="hidden" name="id" value={item.id} />
        <Button variant="secondary" icon="link" type="submit" disabled={!!busy}>{t('consultations.accountLink')}</Button>
      </form>
      {#if item.docUrl}
        <Button variant="secondary" icon="file" href={item.docUrl} target="_blank" rel="noopener noreferrer">{t('consultations.openDoc')}</Button>
      {/if}
      {#if changeable}
        <Button variant="secondary" icon="calendar" onclick={() => (moving = true)}>{t('consultations.move.open')}</Button>
        <Button variant="quiet-danger" onclick={() => (cancelling = true)}>{t('consultations.cancel.open')}</Button>
      {/if}
    </div>
  </article>
  {#if changeable}
    <MoveDialog bind:open={moving} {item} />
    <CancelDialog bind:open={cancelling} {item} {origin} />
  {/if}
{/if}

<style>
  .extra:empty { display: none; }
  .card { padding: 18px 20px; border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: 14px; }
  .head { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--space-4); }
  .when { width: 76px; flex-shrink: 0; display: flex; flex-direction: column; line-height: 1.2; }
  .time { font-size: var(--fs-code); font-weight: 700; font-variant-numeric: tabular-nums; }
  .len { font-size: var(--fs-xs); color: var(--muted); }
  .who { flex: 1 1 240px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .date { font-size: var(--fs-small); color: var(--muted); }
  .name { font-size: var(--fs-name); font-weight: 600; overflow-wrap: anywhere; }
  .topic { font-size: var(--fs-note); overflow-wrap: anywhere; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); padding-left: 92px; }
  .actions form { display: contents; }
  .past { flex-direction: row; flex-wrap: wrap; align-items: center; gap: var(--space-4); padding: var(--space-3) 20px; border-radius: var(--radius-card-s); background: var(--surface-2); }
  .past .time { width: 76px; font-size: var(--fs-name); font-weight: 600; color: var(--muted); }
  .past .who { flex-basis: 220px; line-height: 1.35; }
  .past .name { font-size: var(--fs-body); }
  @media (max-width: 600px) {
    .card { padding: var(--space-4); }
    .actions { padding-left: 0; flex-direction: column; align-items: stretch; }
  }
</style>
