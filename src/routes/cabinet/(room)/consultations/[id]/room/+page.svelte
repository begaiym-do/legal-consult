<script>
  // Lawyer's room (Main role="lawyer"): "Connection", "Law", "End". Entering starts the timer.
  // The transcription card appears only if Settings -> Connection offers it (transcriptionStart is not 'none').
  import RoomPage from '#lib/features/room/RoomPage.svelte';
  import LawyerTranscript from '#lib/features/transcript/LawyerTranscript.svelte';

  let { data } = $props();
</script>

<svelte:head><title>{data.room.topic || data.room.clientName}</title></svelte:head>

<RoomPage initial={data.room} stateUrl="/cabinet/consultations/{data.id}/room/state"
  callUrl="/cabinet/consultations/{data.id}/room/call" connection={data.connection}>
  {#snippet videoExtra(room, call, onchanged)}
    {#if room.transcriptionStart !== 'none'}
      <LawyerTranscript {room} {call} {onchanged} url="/cabinet/consultations/{data.id}/room/transcript" />
    {/if}
  {/snippet}
</RoomPage>
