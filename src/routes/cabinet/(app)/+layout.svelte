<script>
  // Lawyer cabinet: header with sections, then the page.
  import CabinetHeader from '#lib/components/layout/CabinetHeader.svelte';

  let { data, children } = $props();
</script>

<div class="cab cabinet">
  <CabinetHeader lawyerName={data.lawyerName} initials={data.lawyerInitials} pendingPayments={data.pendingPayments} />
  <main>{@render children()}</main>
</div>

<style>
  .cabinet { min-height: 100vh; display: flex; flex-direction: column; background: var(--bg); color: var(--text); }
  main { flex: 1 1 auto; width: 100%; max-width: var(--content-max); box-sizing: border-box; margin: 0 auto; padding: var(--space-6) var(--space-6) var(--space-7); }
  @media (max-width: 600px) { main { padding: var(--space-5) var(--space-4); } }
</style>
