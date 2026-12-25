<script>
  // What stands in the video place: our own tiles (Daily), the backup service's frame (Whereby),
  // or — for the lawyer in WhatsApp — the client's number.
  import { useI18n } from '#lib/i18n/context.js';
  import CallFrame from '#lib/components/call/CallFrame.svelte';
  import VideoTiles from './VideoTiles.svelte';
  import WhatsAppCard from './WhatsAppCard.svelte';

  /** @type {{ call: import('#lib/components/call/call.svelte.js').VideoCall, room: any, other: string, short: string, strip?: boolean }} */
  let { call, room, other, short, strip = false } = $props();
  const { t } = useI18n();
</script>

{#if call.status === 'frame' && call.frameUrl}
  <CallFrame url={call.frameUrl} title={t('room.video.label')} {strip} />
{:else if call.status === 'whatsapp' && room.role === 'lawyer' && !strip}
  <WhatsAppCard name={other} phone={room.clientWhatsapp} />
{:else}
  <VideoTiles name={other} {short} {strip} otherVideo={call.remote.video} otherScreen={call.remote.screen} selfVideo={call.selfVideo} />
{/if}
