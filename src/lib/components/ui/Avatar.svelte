<script>
  // Round badge with initials (e.g. the lawyer's two letters).
  /** @type {{ initials: string, size?: number }} */
  let { initials, size = 40 } = $props();
</script>

<span class="avatar" style:--size="{size}px" aria-hidden="true">{initials}</span>

<style>
  .avatar {
    width: var(--size); height: var(--size); border-radius: 50%; background: var(--avatar-bg); color: var(--text);
    border: 1.5px solid var(--strong); display: inline-flex; align-items: center; justify-content: center;
    font-weight: 700; font-size: var(--fs-small); flex-shrink: 0;
  }
</style>
