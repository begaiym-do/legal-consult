// One request to a video service API. Never throws on its own: the caller gets { ok, status, data }.
// The key goes only into the Authorization header and is never logged.
const TIMEOUT_MS = 8000;

/**
 * @param {string} url
 * @param {string} key
 * @param {{ method?: string, body?: unknown }} [options]
 * @param {typeof fetch} [fetcher]
 */
export async function callApi(url, key, { method = 'GET', body } = {}, fetcher = fetch) {
  try {
    const res = await fetcher(url, {
      method,
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json', accept: 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data, problem: res.ok ? '' : describe(res.status, data) };
  } catch (e) {
    const timeout = e instanceof Error && e.name === 'TimeoutError';
    return { ok: false, status: 0, data: null, problem: timeout ? 'timeout' : 'network' };
  }
}

/**
 * What the service said, for the lawyer's "code for the developer" line and the server log.
 * Only the status and the service's own error words: never the key or the request.
 * @param {number} status @param {any} data
 */
function describe(status, data) {
  const words = [data?.error, data?.info, data?.message].filter((w) => typeof w === 'string').join(': ');
  return `${status}${words ? ` ${words}` : ''}`.replace(/[^\w .:,'()/-]/g, '').slice(0, 160);
}

/** Unix seconds for a Date. */
export const unix = (date) => Math.floor(date.getTime() / 1000);
