<script>
  // Lawyer's side of "Continue in WhatsApp": the client's number and a button to open the chat.
  // The timer, the document and the laws stay on the site.
  import { externalLinks } from '#config/security.js';
  import Button from '#lib/components/ui/Button.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import { formatPhone } from '#lib/logic/format.js';

  /** @type {{ name: string, phone: string }} */
  let { name, phone } = $props();
  const { t } = useI18n();
  const link = $derived(`${externalLinks.whatsapp}${String(phone).replace(/\D/g, '')}`);
</script>

<div class="card">
  <span class="badge"><Icon name="message" size={28} /></span>
  <h2>{t('room.channel.whatsapp')}</h2>
  <p class="who">{name} · {formatPhone(phone)}</p>
  <p class="hint">{t('room.connection.whatsapp.hint')}</p>
  <Button variant="strong" icon="external" href={link} target="_blank" rel="noopener noreferrer" full>{t('room.video.openWhatsapp')}</Button>
</div>

<style>
  .card { min-height: 300px; box-sizing: border-box; padding: var(--space-5); border-radius: var(--radius-l); background: var(--surface); border: 1px solid var(--line); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--space-2); text-align: center; }
  .badge { width: 56px; height: 56px; border-radius: 50%; background: var(--surface-2); color: var(--accent); display: flex; align-items: center; justify-content: center; }
  h2 { margin: 0; font-family: var(--font-serif); font-size: var(--fs-h3); }
  p { margin: 0; }
  .who { font-weight: 600; }
  .hint { color: var(--muted); font-size: var(--fs-note); margin-bottom: var(--space-2); }
</style>
