<script>
  // Text fields, code input, choices, toggle, file upload and tabs.
  import TextField from '#lib/components/ui/TextField.svelte';
  import TextArea from '#lib/components/ui/TextArea.svelte';
  import PhoneField from '#lib/components/ui/PhoneField.svelte';
  import CodeInput from '#lib/components/ui/CodeInput.svelte';
  import Checkbox from '#lib/components/ui/Checkbox.svelte';
  import SegmentedControl from '#lib/components/ui/SegmentedControl.svelte';
  import RadioCards from '#lib/components/ui/RadioCards.svelte';
  import Toggle from '#lib/components/ui/Toggle.svelte';
  import FileUpload from '#lib/components/ui/FileUpload.svelte';
  import Tabs from '#lib/components/ui/Tabs.svelte';
  import business from '#config/business.js';
  import { useI18n } from '#lib/i18n/context.js';
  import Section from './Section.svelte';

  const { t } = useI18n();
  let duration = $state('60');
  let outline = $state('30');
  let conn = $state('site');
  let ai = $state(true);
  let tab = $state('law');
  let files = $state([{ name: 'receipt.jpg', size: 482_000 }]);

  const durations = business.durations.map((m) => ({ value: String(m), label: t(`showcase.min${m}`) }));
  const conns = ['site', 'daily', 'whatsapp'].map((v) => ({ value: v, title: t(`showcase.conn.${v}`), hint: t(`showcase.conn.${v}Hint`) }));
  const tabs = [
    { id: 'law', label: t('showcase.tab.law') },
    { id: 'transcript', label: t('showcase.tab.transcript') },
    { id: 'ai', label: t('showcase.tab.ai'), icon: 'sparkle', ai: true }
  ];
</script>

<Section id="forms" title={t('showcase.section.forms')}>
  <div class="demo-grid">
    <TextField label={t('showcase.field.email')} type="email" placeholder="name@example.com" />
    <TextField label={t('showcase.field.password')} type="password" value="secret12" error={t('showcase.field.errorText')}>
      {#snippet labelAside()}<a href="/reset">{t('showcase.field.forgot')}</a>{/snippet}
    </TextField>
    <PhoneField label={t('showcase.field.phone')} hint={t('showcase.field.phoneHint')} />
    <TextArea label={t('showcase.field.problem')} maxlength={business.problemMaxLength} counter note={t('showcase.field.optional')} />
  </div>
  <div class="demo-grid">
    <CodeInput label={t('showcase.code')} length={6} />
    <CodeInput label={t('showcase.code')} length={6} value="583214" readonly size="s" />
    <Checkbox label={t('auth.remember30')} checked />
  </div>
  <div class="demo-row">
    <SegmentedControl label={t('showcase.duration')} options={durations} bind:value={duration} />
    <SegmentedControl label={t('showcase.duration')} options={durations} bind:value={outline} variant="outline" />
  </div>
  <RadioCards legend={t('showcase.connection')} name="conn" options={conns} bind:value={conn} />
  <Toggle title={t('showcase.toggle')} hint={t('showcase.toggleHint')} bind:checked={ai} />
  <FileUpload label={t('showcase.upload')} hint={t('showcase.uploadHint')} {files} onremove={(i) => files.splice(i, 1)} />
  <div>
    <Tabs {tabs} bind:selected={tab} label={t('showcase.tabs')} idPrefix="demo" />
    <div id="demo-{tab}-panel" role="tabpanel" aria-labelledby="demo-{tab}" tabindex="0">
      <p>{t('showcase.tabPanel', { tab: tabs.find((x) => x.id === tab)?.label ?? '' })}</p>
    </div>
  </div>
</Section>
