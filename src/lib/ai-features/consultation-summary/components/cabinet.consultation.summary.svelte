<script>
  // AI page 8 'Consultation results' (AiDraftReview) in the cabinet.consultation.summary slot: the summary for the
  // client and the document draft side by side; 'I checked' + 'Send to client' or 'Save draft'.
  // The client gets nothing before 'Send' (checked by the database, 001800). Phone: one column (sketch E).
  import { untrack } from 'svelte';
  import { enhance } from '$app/forms';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import Notice from '#lib/components/ui/Notice.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import { formatDate } from '#lib/logic/format.js';
  import { useI18n } from '#lib/i18n/context.js';
  import DocumentDraft from './DocumentDraft.svelte';
  import StepsEditor from './StepsEditor.svelte';
  import SummaryPending from './SummaryPending.svelte';

  /** @type {{ state: any, templates: Array<{ id: string, title: string }>, translate: boolean, canRewrite: boolean, form: any }} */
  let { state: s, templates, translate, canRewrite, form } = $props();
  const { t, lang } = useI18n();
  const sum = $derived(s.summary);
  const sent = $derived(sum?.status === 'sent');
  let key = 0;
  const fromSummary = () => ({
    text: sum?.summary ?? '', title: sum?.documentTitle ?? '', doc: sum?.document ?? '', template: sum?.template ?? null,
    steps: (sum?.steps ?? []).map((x) => ({ key: key++, title: x.title ?? '', note: x.note ?? '', due: x.due ?? '', when: x.when ?? '' }))
  });
  // the route remounts this part when the summary appears or is sent, so local edits start from the server once
  let v = $state(untrack(fromSummary));
  let busy = $state(false);
  const submit = () => { busy = true; return async ({ update }) => { await update({ reset: false }); busy = false; }; };
</script>

<div class="page">
  {#if sum?.byAi && !sent}<div class="banner"><AiBadge kind="prepared" /></div>{/if}
  <div>
    <h1>{t('summary.page.title', { name: s.consultation.clientName })}</h1>
    <p class="lead">{sent ? t('summary.page.sentLead', { date: formatDate(new Date(sum.sentAt), lang()) }) : t('summary.page.lead')}</p>
  </div>

  {#if s.consultation.status !== 'ended'}
    <Notice tone="info">{t('summary.notEnded')}</Notice>
  {:else if !sum}
    <SummaryPending job={s.job} />
  {:else}
    {#if form?.error}<Notice tone="danger">{t(form.error)}</Notice>{/if}
    {#if form?.saved}<Notice tone="ok">{t('summary.saved')}</Notice>{/if}
    <form method="POST" action="?/save" use:enhance={submit} class="columns">
      <section class="card left" aria-labelledby="sum-t">
        <h2 id="sum-t">{t('summary.for.title')}</h2>
        <TextArea label={t('summary.main.label')} name="summary" bind:value={v.text} rows={5} maxlength={1200} disabled={sent} />
        <StepsEditor bind:steps={v.steps} disabled={sent} />
        {#if translate && !sent}<Checkbox name="ky" label={t('summary.ky')} />{/if}
      </section>
      <section class="card right" aria-label={t('summary.doc.titleEmpty')}>
        <DocumentDraft bind:title={v.title} bind:text={v.doc} bind:template={v.template} {templates} {canRewrite} disabled={sent} />
        {#if !sent}
          <Checkbox name="reviewed" label={t('summary.reviewed')} />
          <div class="buttons">
            <Button variant="strong" type="submit" formaction="?/send" disabled={busy}>{t('summary.send')}</Button>
            <Button variant="outline" type="submit" disabled={busy}>{t('summary.save')}</Button>
          </div>
        {/if}
      </section>
    </form>
  {/if}
  <a class="back" href="/cabinet">{t('summary.page.back')}</a>
</div>

<style>
  .page { display: flex; flex-direction: column; gap: 20px; }
  .banner :global(.ai-badge) { width: 100%; box-sizing: border-box; }
  h1 { margin: 0; font-size: var(--fs-h1-s); }
  .lead { margin: 6px 0 0; color: var(--muted); }
  .columns { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start; }
  .card { padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; gap: var(--space-4); box-sizing: border-box; min-width: 0; }
  .left { flex: 5 1 420px; }
  .right { flex: 6 1 460px; }
  h2 { margin: 0; font-size: var(--fs-h3-l); }
  .buttons { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .back { color: var(--primary); font-weight: 600; font-size: var(--fs-note); min-height: var(--tap-min); display: inline-flex; align-items: center; }
  @media (max-width: 600px) {
    .left, .right { flex-basis: 100%; }
    .buttons :global(.btn) { width: 100%; }
  }
</style>
