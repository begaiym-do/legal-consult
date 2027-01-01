<script>
  import { untrack } from 'svelte';
  // The reminder to the client (PaymentsUnpaid): the ready text and the WhatsApp button. Editing lets the
  // lawyer write their own; the server makes the new WhatsApp link (server/messaging), the lawyer presses Send.
  import Button from '#lib/components/ui/Button.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import FormMessage from '#lib/components/shared/FormMessage.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import ActionForm from './ActionForm.svelte';
  import { rowView } from './view.js';

  /** @type {{ p: import('#lib/server/db/payments.js').LawyerPayment & { text: string, reminderUrl: string }, max: number }} */
  let { p, max } = $props();
  const { t, lang } = useI18n();
  const v = $derived(rowView(p, t, lang()));
  // the lawyer's own text and its link live here until they pick another client
  let text = $state(untrack(() => p.text));
  let url = $state(untrack(() => p.reminderUrl));
  let editing = $state(false);
  let error = $state('');
  /** @type {HTMLElement | undefined} */
  let panel = $state();

  $effect(() => {
    // on a phone the panel is under the list: bring it into view
    if (panel && matchMedia('(max-width: 600px)').matches) panel.scrollIntoView({ block: 'start' });
  });
</script>

<aside aria-labelledby="remind-title" bind:this={panel}>
  <div class="head">
    <h2 id="remind-title">{t('payments.reminder.title')}</h2>
    <p class="sub">{t('payments.reminder.subtitle', { client: v.client, date: v.day })}</p>
  </div>
  {#if editing}
    <ActionForm action="remind" id={p.id} refresh={false}
      onresult={(d) => { url = d.reminder.message.url; text = d.reminder.text; editing = false; error = ''; }}
      onerror={(d) => (error = d?.error ?? 'BAD_INPUT')}>
      {#snippet children(busy)}
        <TextArea label={t('payments.reminder.label')} name="text" bind:value={text} rows={6} maxlength={max} counter />
        {#if error}<FormMessage code={error} context="lawyer" />{/if}
        <Button variant="primary" size="l" full type="submit" disabled={busy || !text.trim()}>{t('payments.reminder.save')}</Button>
      {/snippet}
    </ActionForm>
  {:else}
    <p class="text">{text}</p>
    <div class="pair">
      <Button variant="primary" size="l" href={url} target="_blank" rel="noopener noreferrer">{t('payments.reminder.send')}</Button>
      <Button variant="secondary" size="l" onclick={() => (editing = true)}>{t('payments.reminder.edit')}</Button>
    </div>
  {/if}
  <p class="note">{t('payments.reminder.note')}</p>
</aside>

<style>
  aside {
    flex: 2 1 420px; min-width: 0; box-sizing: border-box; padding: 22px; border-radius: var(--radius-xl); background: var(--surface);
    border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); scroll-margin-top: var(--space-4);
  }
  .head { display: flex; flex-direction: column; gap: var(--space-1); }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .sub { margin: 0; color: var(--muted); }
  .text {
    margin: 0; padding: 14px var(--space-4); border-radius: var(--radius-m); background: var(--ok-bg); border: 1px solid var(--ok-line);
    white-space: pre-line; overflow-wrap: anywhere; line-height: 1.6;
  }
  .pair { display: grid; grid-template-columns: 1fr auto; gap: 10px; }
  .pair > :global(.btn.l) { white-space: nowrap; padding-inline: var(--space-4); }
  .note { margin: 0; font-size: var(--fs-small); color: var(--muted); }
  @media (max-width: 480px) { .pair { grid-template-columns: 1fr; } }
</style>
