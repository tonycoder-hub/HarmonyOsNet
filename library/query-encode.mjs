/**
 * GET query encoding extracted from @abner/net BaseRequest.setGetUrl.
 *
 * 1.1.4 always applied encodeURIComponent to GET setParams values.
 * 1.1.6 made that opt-in (setEncodeParams, default off), which broke
 * Chinese/reserved characters. Blind encodeURIComponent also double-encodes
 * values callers already encoded — the reason encoding was gated.
 *
 * This helper restores 1.1.4 auto-encode and normalizes via decode-then-encode
 * so already-encoded values stay single-encoded.
 */

export function encodeQueryComponent(value) {
  const str = String(value);
  try {
    return encodeURIComponent(decodeURIComponent(str));
  } catch (_err) {
    return encodeURIComponent(str);
  }
}

/**
 * Mirrors BaseRequest.setGetUrl query-string assembly.
 * Encoding is on by default (1.1.4 behavior). Pass false to opt out.
 */
export function buildGetQueryUrl(url, params, encodeParams = true) {
  let result = url;
  try {
    const serialized = JSON.stringify(params ?? {});
    if (url.indexOf("?") === -1 && url.indexOf("=") === -1 && serialized !== "{}") {
      let query = "";
      const parsed = JSON.parse(serialized);
      for (const key of Object.keys(params)) {
        const raw = parsed[key];
        const value = encodeParams ? encodeQueryComponent(raw) : raw;
        query = query + key + "=" + value + "&";
      }
      result = result + "?" + query.substring(0, query.length - 1);
    }
  } catch (_err) {
    // Match library: builder failures leave the original URL unchanged.
  }
  return result;
}
