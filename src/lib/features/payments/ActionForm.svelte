<script>
  // A form of Cabinet → Payments (confirm, mark paid, not found, reminder). It stays on the page:
  // the answer goes to onresult, a database error to onerror, then the lists are read again.
  import { enhance } from '$app/forms';
  import { invalidate } from '$app/navigation';

  /**
   * @type {{ action: string, id: string, onresult?: (data: any) => void, onerror?: (data: any) => void, refresh?: boolean,
   *   children: import('svelte').Snippet<[boolean]> }}
   */
  let { action, id, onresult, onerror, refresh = true, children } = $props();
  let busy = $state(false);
</script>

<form
  method="POST"
  action="?/{action}"
  use:enhance={() => {
    busy = true;
    return async ({ result }) => {
      busy = false;
      if (result.type === 'success') {
        onresult?.(result.data);
        if (refresh) await invalidate('cabinet:payments');
      } else if (result.type === 'failure') {
        onerror?.(result.data);
        await invalidate('cabinet:payments');
      } else {
        onerror?.({ error: 'UNAVAILABLE' });
      }
    };
  }}
>
  <input type="hidden" name="id" value={id} />
  {@render children(busy)}
</form>

<style>
  form { display: contents; }
</style>
