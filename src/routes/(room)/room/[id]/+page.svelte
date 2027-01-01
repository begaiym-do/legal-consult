<script>
  // Client's room: the code first (RoomCode), then the room itself (RoomPage decides the stage).
  import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
  import RoomCodeForm from '#lib/features/room/RoomCodeForm.svelte';
  import RoomPage from '#lib/features/room/RoomPage.svelte';
  import RoomCancelled from '#lib/features/room/RoomCancelled.svelte';
  import ClientTranscript from '#lib/features/transcript/ClientTranscript.svelte';
  import TranscriptConsent from '#lib/features/transcript/TranscriptConsent.svelte';
  import { useI18n } from '#lib/i18n/context.js';

  let { data, form } = $props();
  const { t } = useI18n();
</script>

<svelte:head><title>{data.entered ? data.room.topic || t('room.code.title') : data.cancelled ? t('room.cancelled.title') : t('room.code.title')}</title></svelte:head>

{#if data.entered}
  {#key data.room.slug}
    <RoomPage initial={data.room} stateUrl="/room/{data.room.slug}/state" callUrl="/room/{data.room.slug}/call">
      {#snippet waitingExtra(room, onchanged)}
        {#if room.transcriptionStart !== 'none'}
          <TranscriptConsent consent={data.consent} agreed={room.transcriptConsent} {onchanged} />
        {/if}
      {/snippet}
      {#snippet videoExtra(room, call)}<ClientTranscript {room} {call} />{/snippet}
    </RoomPage>
  {/key}
{:else}
  <SiteHeader variant="minimal" />
  <main class="code">
    {#if data.cancelled}<RoomCancelled {...data.cancelled} />{:else}<RoomCodeForm consultation={data.consultation} {form} />{/if}
  </main>
{/if}

<style>
  .code { flex: 1 1 auto; display: flex; align-items: center; justify-content: center; padding: 40px var(--space-5); }
  @media (max-width: 480px) { .code { padding: var(--space-5) var(--space-3); align-items: flex-start; } }
</style>
