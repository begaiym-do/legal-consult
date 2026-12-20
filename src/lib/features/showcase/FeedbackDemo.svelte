<script>
  // Notices, toast, modal window, pop-up menu and the empty state.
  import Notice from '#lib/components/ui/Notice.svelte';
  import Toast from '#lib/components/ui/Toast.svelte';
  import Modal from '#lib/components/ui/Modal.svelte';
  import Menu from '#lib/components/ui/Menu.svelte';
  import Button from '#lib/components/ui/Button.svelte';
  import EmptyState from '#lib/components/ui/EmptyState.svelte';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  const tones = /** @type {const} */ (['danger', 'warn', 'info', 'ok', 'ai']);
  let modal = $state(false);
  let menu = $state(false);
  let connection = $state('video');
  const items = [
    { id: 'video', title: t('showcase.conn.site'), icon: 'video' },
    { id: 'audio', title: t('showcase.menu.audio'), icon: 'mic' },
    { id: 'whatsapp', title: t('showcase.menu.whatsapp'), icon: 'phone' }
  ];
</script>

<Section id="feedback" title={t('showcase.section.feedback')}>
  <div class="demo-grid">
    {#each tones as tone (tone)}<Notice {tone}>{t(`showcase.notice.${tone}`)}</Notice>{/each}
  </div>
  <div class="demo-row"><Toast title={t('showcase.toast.title')} text={t('showcase.toast.text')} /></div>
  <div class="demo-row">
    <Button variant="strong" onclick={() => (modal = true)}>{t('showcase.modal.open')}</Button>
    <div class="menu-anchor">
      <Button variant="secondary" icon="video" pressed={menu} onclick={() => (menu = !menu)}>{t('showcase.menu.open')}</Button>
      {#if menu}
        <div class="menu-pop">
          <Menu bind:open={menu} label={t('showcase.menu.open')} heading={t('showcase.menu.open')} current={items.find((i) => i.id === connection)?.title} {items}
            onselect={(id) => { connection = id; menu = false; }} />
        </div>
      {/if}
    </div>
  </div>
  <EmptyState title={t('showcase.empty.title')} text={t('showcase.empty.text')} />
</Section>

<Modal bind:open={modal} title={t('showcase.modal.title')} width={480}>
  <p>{t('showcase.modal.text')}</p>
  {#snippet actions()}
    <Button variant="danger" size="l" full onclick={() => (modal = false)}>{t('showcase.modal.ok')}</Button>
    <Button variant="secondary" full onclick={() => (modal = false)}>{t('ui.cancel')}</Button>
  {/snippet}
</Modal>

<style>
  .menu-anchor { position: relative; }
  .menu-pop { position: absolute; top: calc(100% + var(--space-2)); left: 0; z-index: 5; }
</style>
