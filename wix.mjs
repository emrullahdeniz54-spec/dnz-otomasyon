// Ortak Wix REST yardımcıları (API anahtarıyla). Loglara müşteri bilgisi YAZILMAZ.
export const SITE = process.env.WIX_SITE_ID || '4e6262af-3931-4746-9a5b-7113f6d7f10f';
const KEY = process.env.WIX_API_KEY;
if (!KEY) { console.error('WIX_API_KEY gizli anahtarı tanımlı değil.'); process.exit(1); }
export async function api(method, path, body) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch('https://www.wixapis.com' + path, {
      method,
      headers: { Authorization: KEY, 'wix-site-id': SITE, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    const t = await r.text();
    if (r.ok) return t ? JSON.parse(t) : {};
    if ((r.status === 429 || r.status >= 500) && i < 2) { await new Promise(s => setTimeout(s, 2000 * (i + 1))); continue; }
    throw new Error(method + ' ' + path.split('?')[0] + ' → HTTP ' + r.status);
  }
}
export async function queryAll(collection, fields) {
  const out = []; let offset = 0;
  while (true) {
    const q = { paging: { limit: 100, offset } };
    const body = { dataCollectionId: collection, query: q };
    if (fields) body.query.fields = fields;
    const r = await api('POST', '/wix-data/v2/items/query', body);
    const its = r.dataItems || [];
    out.push(...its);
    if (its.length < 100) break;
    offset += 100;
  }
  return out;
}
export async function allMembers() {
  const out = []; let offset = 0, total = 0;
  do {
    const r = await api('POST', '/members/v1/members/query', { query: { paging: { limit: 100, offset } }, fieldsets: ['FULL'] });
    total = (r.metadata && r.metadata.total) || 0;
    out.push(...(r.members || []));
    offset += 100;
  } while (offset < total);
  return out;
}
