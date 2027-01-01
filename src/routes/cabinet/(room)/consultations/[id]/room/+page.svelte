<script>
  // Lawyer's room (Main role="lawyer"): "Connection", "Law", "End". Entering starts the timer.
  // With transcription offered (Settings -> Connection) the right side gets tabs: transcript / document / laws
  // (approved sketch); facts from the conversation (live-notes) appear under the video; the AI law search
  // (law-hints) sits above the law links.
  import RoomPage from '#lib/features/room/RoomPage.svelte';
  import FactsBlock from '#lib/features/transcript/FactsBlock.svelte';
  import LawHints from '#lib/features/law-search/LawHints.svelte';
  import LawyerTranscript from '#lib/features/transcript/LawyerTranscript.svelte';
  import { TranscriptStore } from '#lib/features/transcript/store.svelte.js';
  import { useI18n } from '#lib/i18n/context.js';

  let { data } = $props();
  const { t } = useI18n();
  const url = $derived(`/cabinet/consultations/${data.id}/room/transcript`);
  // svelte-ignore state_referenced_locally
  const store = new TranscriptStore(`/cabinet/consultations/${data.id}/room/transcript`);
  const offered = $derived(data.room.transcriptionStart !== 'none');
  const panels = $derived(offered ? [{ id: 'transcript', label: t('transcript.tab.transcript'), ai: true, first: true, content: transcriptTab }] : []);
</script>

{#snippet transcriptTab(room, call, onchanged)}
  <!-- on a phone the facts sit above the transcript (sketch, part V); on a computer under the video -->
  {#if data.ai.notes}<div class="on-phone"><FactsBlock {store} /></div>{/if}
  <LawyerTranscript {room} {call} {onchanged} {url} {store} notes={data.ai.notes} />
{/snippet}

<svelte:head><title>{data.room.topic || data.room.clientName}</title></svelte:head>

<RoomPage initial={data.room} stateUrl="/cabinet/consultations/{data.id}/room/state"
  callUrl="/cabinet/consultations/{data.id}/room/call" connection={data.connection} {panels}>
  {#snippet lawExtra(room, onchanged)}
    {#if data.ai.laws}<LawHints {room} {onchanged} />{/if}
  {/snippet}
  {#snippet videoExtra()}
    {#if offered && data.ai.notes}<div class="on-desk"><FactsBlock {store} /></div>{/if}
  {/snippet}
</RoomPage>

<style>
  .on-phone { display: none; }
  @media (max-width: 900px) {
    .on-phone { display: block; }
    .on-desk { display: none; }
  }
</style>
