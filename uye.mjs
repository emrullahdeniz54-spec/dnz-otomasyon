// 1) Davet edilmiş (panelde telefonu kayıtlı) bekleyen üyeleri onaylar.
// 2) Onaylı üyelerin cari ekstresini (CariHazir'dan) CariEkstre'ye, üyenin kendisi görecek şekilde yazar.
import { api, queryAll, allMembers } from './wix.mjs';
const DOM = '@uye.dnztekstilbaski.com';
const ALIAS = { '5330889815': '5332248014' };
const loc = ph => { ph = ALIAS[ph] || ph; return ph.charAt(0) === '+' ? ph.slice(1) : '90' + ph; };
const hazir = await queryAll('CariHazir');
if (!hazir.length) { console.log('CariHazir boş: panelde bir kez "Müşteri ekranına aktar" düğmesine basılmalı.'); process.exit(0); }
const byLoc = {};
for (const it of hazir) {
  const r = it.data || {};
  const phones = [];
  [r.phone].concat(r.auth || []).forEach(p => { if (p && phones.indexOf(p) < 0) phones.push(p); });
  for (const ph of phones) (byLoc[loc(ph)] = byLoc[loc(ph)] || []).push({ r, ph });
}
const members = await allMembers();
let approved = 0, written = 0, same = 0, failed = 0;
for (const m of members) {
  const e = String(m.loginEmail || '').toLowerCase();
  if (!e.endsWith(DOM)) continue;
  const L = byLoc[e.slice(0, e.length - DOM.length)];
  if (!L) continue;
  if (m.status === 'PENDING') {
    try { await api('POST', '/members/v1/members/' + m.id + '/approve', {}); m.status = 'APPROVED'; approved++; } catch (x) { failed++; continue; }
  }
  if (m.status !== 'APPROVED') continue;
  for (const { r, ph } of L) {
    const id = ph === r.phone ? 'c-' + r.cid : 'c-' + r.cid + '-' + ph.replace('+', 'x');
    let cur = null;
    try { cur = (await api('GET', '/wix-data/v2/items/' + encodeURIComponent(id) + '?dataCollectionId=CariEkstre')).dataItem; } catch (x) {}
    const d = cur && cur.data;
    if (d && d._owner === m.id && d.updatedAt === r.updatedAt) { same++; continue; }
    const data = { name: r.name, phone: ph, summary: r.summary, entries: r.entries, updatedAt: r.updatedAt };
    try {
      await api('POST', '/wix-data/v2/items/save', { dataCollectionId: 'CariEkstre', dataItem: { id, data } });
      const u = await api('PUT', '/wix-data/v2/items/' + encodeURIComponent(id), { dataCollectionId: 'CariEkstre', dataItem: { id, data: Object.assign({ _id: id, _owner: m.id }, data) } });
      if (u.dataItem && u.dataItem.data && u.dataItem.data._owner === m.id) written++; else failed++;
    } catch (x) { failed++; }
  }
}
console.log('Onaylanan üye: ' + approved + ' · güncellenen ekstre: ' + written + ' · zaten güncel: ' + same + (failed ? ' · hata: ' + failed : ''));
if (failed) process.exit(1);
