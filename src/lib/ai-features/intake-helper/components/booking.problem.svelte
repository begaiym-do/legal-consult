<script>
  // AI page 1 in the booking.problem slot: the story, consent, the help button, the short version and questions.
  // the short version to choose and up to three questions. Without consent or an answer it is the usual form.
  import business from '#config/business.js';
  import AiUnavailable from '#lib/components/shared/AiUnavailable.svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import IntakeQuestions from './IntakeQuestions.svelte';

  /** @type {{ values?: Record<string, string>, error?: string }} */
  let { values = {}, error } = $props();
  const { t } = useI18n();
  const max = business.problemMaxLength;
  const draft = crypto.randomUUID();

  let story = $state(values.story ?? values.problem ?? '');
  let consent = $state(values.aiConsent === 'on');
  let busy = $state(false);
  let failed = $state(false);
  /** @type {{ shortVersion: string, questions: { text: string, options: string[] }[], topic: string } | null} */
  let ai = $state(null);
  /** 'use' | 'edit' | 'keep' | null */
  let choice = $state(null);
  let edited = $state('');
  let answers = $state([]);

  const problem = $derived(
    choice === 'use' ? ai.shortVersion : choice === 'edit' ? edited : choice === 'keep' ? story.trim().slice(0, max) : story.trim()
  );
  const tooLong = $derived(!ai && story.trim().length > max);
  const answered = $derived(answers.filter((a) => a && a.trim()).length);

  async function help() {
    busy = true; failed = false;
    try {
      const res = await fetch('/api/ai/intake-helper', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ story, consent, draft })
      });
      const r = await res.json();
      if (r.ok) { ai = r.data; answers = r.data.questions.map(() => ''); choice = null; } else failed = true;
    } catch { failed = true; }
    busy = false;
  }
</script>

<div class="intake">
  <div>
    <h2>{t('intake.title')}</h2>
    <p class="lead">{t('intake.lead', { max })}</p>
  </div>
  <TextArea label={t('intake.story')} name="story" rows={6} maxlength={business.storyMaxLength} hint={t('intake.storyHint')}
    bind:value={story} error={tooLong ? t('intake.tooLong', { count: story.trim().length, max }) : error} required />
  <Checkbox label={t('intake.consent')} name="aiConsent" bind:checked={consent} />
  <a class="link" href="/privacy" target="_blank" rel="noopener">{t('intake.consentLink')}</a>
  <div class="row">
    <Button variant="ai" icon="sparkle" onclick={help} disabled={!consent || busy || !story.trim()}>{busy ? t('intake.busy') : t('intake.help')}</Button>
    {#if failed}<AiUnavailable />{/if}
  </div>

  {#if ai}
    <section class="short" aria-labelledby="short-t">
      <div class="head"><h3 id="short-t">{t('intake.short')}</h3><AiBadge kind="prepared" /></div>
      {#if choice === 'edit'}
        <TextArea label={t('intake.short')} rows={4} maxlength={max} counter bind:value={edited} />
      {:else}
        <p class="text">{ai.shortVersion}</p>
      {/if}
      <div class="row">
        <Button variant={choice === 'use' ? 'strong' : 'outline'} onclick={() => (choice = 'use')}>{t('intake.use')}</Button>
        <Button variant={choice === 'edit' ? 'strong' : 'outline'} onclick={() => { edited = ai.shortVersion; choice = 'edit'; }}>{t('intake.edit')}</Button>
        <Button variant={choice === 'keep' ? 'strong' : 'ghost'} onclick={() => (choice = 'keep')}>{t('intake.keep')}</Button>
      </div>
      {#if choice}<p class="note">{choice === 'keep' && story.trim().length > max ? t('intake.keptLong', { max }) : t('intake.chosen')}</p>{/if}
    </section>
    {#if ai.questions.length}<IntakeQuestions questions={ai.questions} bind:answers />{/if}
    <p class="preview"><span>{t('intake.preview')}:</span> <strong>{ai.topic}</strong> · {t('intake.answered', { done: answered, all: ai.questions.length })}</p>
  {/if}

  <input type="hidden" name="problem" value={problem} />
  <input type="hidden" name="aiTopic" value={ai && choice ? ai.topic : ''} />
  <input type="hidden" name="aiAnswers" value={ai ? JSON.stringify(ai.questions.map((q, i) => ({ q: q.text, a: (answers[i] ?? '').trim() }))) : ''} />
  <input type="hidden" name="aiShort" value={ai && choice ? problem : ''} />
</div>

<style>
  .intake { display: flex; flex-direction: column; gap: var(--space-3); }
  h2 { margin: 0 0 var(--space-1); font-family: var(--font-serif); font-size: var(--fs-h2-s); }
  h3 { margin: 0; font-size: var(--fs-body); }
  .lead, .note { margin: 0; color: var(--muted); font-size: var(--fs-small); }
  .link { font-size: var(--fs-small); color: var(--primary); align-self: flex-start; }
  .row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-2); }
  .short { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-4); border-radius: var(--radius-m); border: 1px solid var(--ai-line); background: var(--surface); }
  .head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--space-2); }
  .text { margin: 0; }
  .preview { margin: 0; font-size: var(--fs-small); }
  .preview span { color: var(--muted); }
</style>
