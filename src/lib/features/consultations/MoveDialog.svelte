<script>
  // "Move" (sketch approved 2026-12-28): free times from the lawyer's schedule, without this
  // consultation's own time. Clicking a time moves it; the server then returns the ready WhatsApp message.
  import { enhance } from '$app/forms';
  import TimePicker from '#lib/components/shared/TimePicker.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import { formatDate, formatTime } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';

  /** @type {{ open?: boolean, item: { id: string, startsAt: string, minutes: number, client: { name: string } } }} */
  let { open = $bindable(false), item } = $props();
  const { t, lang } = useI18n();
  /** @type {{ date: string, weekday: number, slots: { time: string, startsAt: string }[] }[] | null} */
  let days = $state(null);
  let failed = $state(false);
  let busy = $state(false);
  const at = $derived(new Date(item.startsAt));

  async function loadDays() {
    days = null;
    failed = false;
    try {
      const res = await fetch(`/cabinet/consultations/${item.id}/slots`, { headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      days = (await res.json()).days;
    } catch {
      failed = true;
    }
  }
  $effect(() => { if (open) loadDays(); });

  const submit = () => {
    busy = true;
    return async ({ update }) => {
      await update({ reset: false });
      busy = false;
      open = false;
    };
  };
</script>

<Modal bind:open title={t('consultations.move.title')} width={640}
  subtitle={t('consultations.move.now', { name: item.client.name, date: formatDate(at, lang()), time: formatTime(at, lang()), minutes: item.minutes })}>
  {#if failed}
    <Notice tone="warn">{t('consultations.move.failed')}</Notice>
  {:else if days === null}
    <p class="note" role="status">{t('consultations.move.loading')}</p>
  {:else}
    <form method="POST" action="?/move" use:enhance={submit}>
      <input type="hidden" name="id" value={item.id} />
      <TimePicker {days} disabled={busy} />
    </form>
    <p class="note">{t('consultations.move.note')}</p>
  {/if}
</Modal>

<style>
  form { display: block; }
  .note { margin: 0; color: var(--muted); font-size: var(--fs-small); }
</style>
