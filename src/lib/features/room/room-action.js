// Forms in the room post to the page's actions; the room state itself is then asked again from the server
// (the page does not reload). Errors come back as an i18n key for the form that sent them.

/**
 * @param {{ onchanged: () => void, onerror?: (key: string) => void, onbusy?: (busy: boolean) => void, reset?: boolean }} o
 * @returns {import('@sveltejs/kit').SubmitFunction}
 */
export function roomAction({ onchanged, onerror, onbusy, reset = true }) {
  return ({ formElement }) => {
    onbusy?.(true);
    return async ({ result }) => {
      onbusy?.(false);
      if (result.type === 'success') {
        if (reset) formElement.reset();
        onerror?.('');
        onchanged();
      } else if (result.type === 'failure') {
        const d = /** @type {Record<string, string>} */ (result.data ?? {});
        onerror?.(d.lawError ?? d.docError ?? d.error ?? 'error.generic');
      } else if (result.type === 'redirect') {
        window.location.assign(result.location);
      } else {
        onerror?.('error.generic');
      }
    };
  };
}
