<script>
  // The assistant's conversation (AI pages 10-12): questions, answers marked as the assistant's, quick questions,
  // the question field. Nothing is kept: a new opening starts again. The server only reads; a draft is sent or put
  // into the document only by the lawyer (copy, WhatsApp).
  import { tick } from 'svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  /**
   * @type {{ mode: 'cabinet' | 'room', consultationId?: string, quick: string[],
   *   onlaw?: () => void, ondoc?: () => void }}
   * quick: names of the quick questions (assistant.quick.<name>); a question ending with a space waits for the rest
   */
  let { mode, consultationId, quick, onlaw, ondoc } = $props();
  const { t } = useI18n();
  /** @type {Array<{ q: string, a?: { text: string, refs: any[], draft: any } | null, error?: string }>} */
  let turns = $state([]);
  let question = $state('');
  let busy = $state(false);
  let copied = $state(-1);
  /** @type {HTMLTextAreaElement | undefined} */
  let field = $state();
  /** @type {HTMLElement | undefined} */
  let list = $state();

  async function send(text = question) {
    const q = text.trim();
    if (!q || busy) return;
    const history = turns.filter((x) => x.a).map((x) => ({ q: x.q, a: x.a?.text ?? '' }));
    turns = [...turns, { q }];
    question = '';
    busy = true;
    const i = turns.length - 1;
    try {
      const res = await fetch('/api/cabinet/assistant', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ mode, consultationId, question: q, history })
      });
      const r = res.ok ? await res.json() : { ok: false, code: 'AI_OFF' };
      turns[i] = r.ok ? { q, a: { text: r.text, refs: r.refs ?? [], draft: r.draft ?? null } } : { q, error: r.code === 'LIMIT' ? 'assistant.limit' : 'assistant.off' };
    } catch {
      turns[i] = { q, error: 'assistant.off' };
    }
    busy = false;
    await tick();
    if (list) list.scrollTop = list.scrollHeight;
  }

  /** @param {string} name */
  async function pick(name) {
    const q = t(`assistant.quick.${name}.q`);
    if (q.endsWith(' ')) {
      question = q;
      await tick();
      field?.focus();
      field?.setSelectionRange(q.length, q.length);
    } else send(q);
  }

  /** @param {string} text @param {number} i */
  async function copy(text, i) {
    try {
      await navigator.clipboard.writeText(text);
      copied = i;
      setTimeout(() => (copied = -1), 2500);
      return true;
    } catch {
      return false;
    }
  }

  /** @param {KeyboardEvent} e */
  function keys(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }
</script>

<span class="sees">{t(`assistant.sees.${mode}`)}</span>
<div class="turns" bind:this={list} aria-live="polite">
  {#if !turns.length}<p class="hello">{t(`assistant.hello.${mode}`)}</p>{/if}
  {#each turns as turn, i (i)}
    <p class="q">{turn.q}</p>
    {#if turn.a}
      <div class="a">
        <span class="who"><Icon name="sparkle" size={14} />{t(turn.a.draft ? (turn.a.draft.kind === 'clause' ? 'assistant.who.clause' : 'assistant.who.draft') : 'assistant.title')}</span>
        <p class="text">{turn.a.text}</p>
        {#if turn.a.draft}
          <p class="draft">{turn.a.draft.text}</p>
          <div class="row">
            {#if turn.a.draft.kind === 'clause'}
              <Button variant="strong" size="s" icon={copied === i ? 'check' : 'copy'}
                onclick={async () => { if (await copy(turn.a?.draft.text ?? '', i)) ondoc?.(); }}>
                {t(copied === i ? 'assistant.toDocument.done' : 'assistant.toDocument')}
              </Button>
            {:else}
              <Button variant="secondary" size="s" icon={copied === i ? 'check' : 'copy'} onclick={() => copy(turn.a?.draft.text ?? '', i)}>
                {t(copied === i ? 'ui.copied' : 'ui.copy')}
              </Button>
              {#if turn.a.draft.whatsapp}
                <Button variant="secondary" size="s" icon="message" href={turn.a.draft.whatsapp} target="_blank" rel="noopener noreferrer">{t('assistant.whatsapp')}</Button>
              {/if}
            {/if}
          </div>
          {#if turn.a.draft.kind === 'message'}<span class="small">{t('assistant.draft.note')}</span>{/if}
        {/if}
        {#if turn.a.refs.length}
          <div class="row">
            {#each turn.a.refs as ref, j (j)}
              {#if ref.kind === 'law'}
                <Button variant="secondary" size="s" onclick={() => onlaw?.()}>{t('assistant.ref.law')}</Button>
              {:else}
                <Button variant="secondary" size="s" href={ref.href} target={ref.kind === 'document' ? '_blank' : undefined}
                  rel={ref.kind === 'document' ? 'noopener noreferrer' : undefined}>{t(ref.kind === 'document' ? 'consultations.openDoc' : `assistant.ref.${ref.kind}`)}</Button>
              {/if}
            {/each}
          </div>
        {/if}
      </div>
    {:else if turn.error}
      <p class="off" role="status"><Icon name="sparkle" size={16} />{t(turn.error)}</p>
    {:else}
      <p class="a thinking"><span class="who"><Icon name="sparkle" size={14} />{t('assistant.title')}</span>{t('assistant.thinking')}</p>
    {/if}
  {/each}
</div>
<div class="chips">
  {#each quick as name (name)}
    <button type="button" class="chip" disabled={busy} onclick={() => pick(name)}>{t(name === 'message' ? 'consultations.messageLabel' : `assistant.quick.${name}`)}</button>
  {/each}
</div>
<form class="ask" onsubmit={(e) => { e.preventDefault(); send(); }}>
  <label for="ask-{mode}" class="sr">{t('assistant.ask.label')}</label>
  <textarea id="ask-{mode}" rows="2" bind:this={field} bind:value={question} onkeydown={keys} maxlength="800" placeholder={t('assistant.ask.placeholder')}></textarea>
  <Button variant="strong" type="submit" icon="next" label={t('assistant.ask.send')} disabled={busy || !question.trim()} />
</form>

<style>
  .sees { align-self: flex-start; padding: 4px 10px; border-radius: var(--radius-pill); background: var(--surface-2); color: var(--muted); font-size: var(--fs-xs); font-weight: 600; }
  .turns { display: flex; flex-direction: column; gap: 10px; overflow-y: auto; min-height: 0; flex: 1 1 auto; }
  .hello { margin: 0; color: var(--muted); font-size: var(--fs-note); }
  .q { margin: 0; align-self: flex-end; max-width: 85%; padding: 10px 12px; border-radius: 14px 14px 4px 14px; background: var(--primary); color: var(--on-primary); font-size: var(--fs-note); white-space: pre-wrap; overflow-wrap: anywhere; }
  .a { margin: 0; max-width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 14px 14px 14px 4px; background: var(--ai-soft); border: 1px solid var(--ai-line); font-size: var(--fs-note); display: flex; flex-direction: column; gap: 6px; }
  .who { display: inline-flex; align-items: center; gap: 4px; color: var(--ai); font-weight: 700; font-size: var(--fs-xs); }
  .text { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; }
  .draft { margin: 0; padding: 8px 10px; border-radius: var(--radius-m); border: 1px dashed var(--ai-line); background: var(--surface); white-space: pre-wrap; overflow-wrap: anywhere; }
  .row { display: flex; flex-wrap: wrap; gap: 6px; }
  .small { color: var(--muted); font-size: var(--fs-xs); }
  .thinking { color: var(--muted); }
  .off { margin: 0; display: flex; align-items: center; gap: 6px; padding: 10px 12px; border-radius: var(--radius-m); background: var(--surface-2); color: var(--muted); font-size: var(--fs-note); }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; }
  .chip { min-height: var(--tap-min); padding: 0 12px; border-radius: var(--radius-pill); border: 1px solid var(--ai-line); background: var(--surface); color: var(--ai); font: inherit; font-size: var(--fs-small); font-weight: 600; cursor: pointer; }
  .chip:disabled { opacity: 0.6; cursor: default; }
  .chip:focus-visible { outline: 2px solid var(--ai); outline-offset: 2px; }
  .ask { display: flex; gap: 8px; align-items: flex-end; }
  textarea { flex: 1 1 auto; min-width: 0; min-height: var(--tap-min); box-sizing: border-box; padding: 10px 12px; border-radius: var(--radius-field); border: 1px solid var(--line); background: var(--field); color: var(--text); font: inherit; resize: vertical; }
  textarea:focus-visible { outline: 2px solid var(--primary); outline-offset: 1px; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
</style>
