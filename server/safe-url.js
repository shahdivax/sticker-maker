export class ResolveError extends Error {
  constructor(message, status = 422) { super(message); this.status = status; }
}

// The API fetches links on behalf of visitors, so refuse anything that points
// at the server's own network. This checks the literal host only; it does not
// resolve DNS, which is enough on Vercel where functions have no private network.
const PRIVATE = [
  /^localhost$/i, /\.local(domain)?$/i, /\.internal$/i,
  /^127\./, /^10\./, /^192\.168\./, /^172\.(1[6-9]|2\d|3[01])\./, /^169\.254\./, /^0\./,
  /^\[?::1?\]?$/, /^\[?f[cd]/i, /^\[?fe80:/i,
];

export function assertPublicUrl(raw) {
  let url;
  try { url = new URL(String(raw ?? '').trim()); } catch { throw new ResolveError('That is not a valid link.', 400); }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new ResolveError('Only http and https links work.', 400);
  if (PRIVATE.some((re) => re.test(url.hostname))) throw new ResolveError('That link points at a private address.', 400);
  return url;
}
