<script>
  // Lawyer's room (Main role="lawyer"): "Connection", "Law", "End". Entering starts the timer.
  import RoomPage from '#lib/features/room/RoomPage.svelte';

  let { data } = $props();
</script>

<svelte:head><title>{data.room.topic || data.room.clientName}</title></svelte:head>

<RoomPage initial={data.room} stateUrl="/cabinet/consultations/{data.id}/room/state"
  callUrl="/cabinet/consultations/{data.id}/room/call" connection={data.connection} />
