<script>
  // QR code for Google Authenticator. The picture itself comes from Supabase (enrolment returns it as SVG),
  // this component only frames it — no extra library is needed.
  /** @type {{ src: string, alt: string, size?: number }} */
  let { src, alt, size = 196 } = $props();
</script>

<div class="qr" style:--size="{size}px">
  <img {src} {alt} width={size} height={size} />
</div>

<style>
  .qr { display: inline-flex; padding: var(--space-3); border-radius: var(--radius-m); background: var(--qr-bg); border: 1px solid var(--line); }
  img { width: var(--size); height: var(--size); display: block; image-rendering: pixelated; }
</style>
