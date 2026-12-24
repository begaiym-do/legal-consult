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
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

/** Unix seconds for a Date. */
export const unix = (date) => Math.floor(date.getTime() / 1000);
