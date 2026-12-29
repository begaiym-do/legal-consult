<script>
  // Buttons, chips, AI badges, avatar and icons.
  import Button from '#lib/components/ui/Button.svelte';
  import Chip from '#lib/components/ui/Chip.svelte';
  import AiBadge from '#lib/components/ui/AiBadge.svelte';
  import Avatar from '#lib/components/ui/Avatar.svelte';
  import Icon from '#lib/components/ui/Icon.svelte';
  import { icons } from '#lib/components/ui/icons.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  const variants = ['primary', 'outline', 'secondary', 'strong', 'ghost', 'ai', 'danger', 'quiet-danger'];
  const chips = ['today', 'soon', 'done', 'ok', 'warn', 'danger'];
  const badges = /** @type {const} */ (['prepared', 'review', 'translated', 'receipt', 'summary']);
</script>

<Section id="buttons" title={t('showcase.section.buttons')}>
  <div class="demo-row">
    {#each variants as v (v)}<Button variant={v}>{t('showcase.button')} {v}</Button>{/each}
  </div>
  <div class="demo-row">
    <Button variant="primary" size="l" icon="next">{t('cta.book')}</Button>
    <Button variant="outline" size="m" icon="login">{t('nav.login')}</Button>
    <Button variant="secondary" size="s" icon="copy">{t('ui.copy')}</Button>
    <Button variant="secondary" icon="close" label={t('ui.close')} />
    <Button variant="primary" disabled>{t('showcase.button')}</Button>
  </div>
  <div class="demo-row">
    {#each chips as c (c)}<Chip tone={c}>{t(['today', 'soon', 'done'].includes(c) ? `status.${c}` : `showcase.chip.${c}`)}</Chip>{/each}
  </div>
  <div class="demo-row">
    {#each badges as b (b)}<AiBadge kind={b} />{/each}
  </div>
  <div class="demo-row">
    <Avatar initials={t('showcase.initials')} /><Avatar initials={t('showcase.initials')} size={56} />
  </div>
  <div class="demo-row icons" aria-label={t('showcase.icons')}>
    {#each Object.keys(icons) as name (name)}
      <span class="icon"><Icon {name} /><small>{name}</small></span>
    {/each}
  </div>
</Section>

<style>
  .icon { display: inline-flex; flex-direction: column; align-items: center; gap: var(--space-1); width: 72px; color: var(--text); }
  small { font-size: var(--fs-xs); color: var(--muted); }
</style>
