// Garanti BBVA USD kurunu kur.doviz.com'dan okur; Wix ExchangeRates/usd kaydını ve kur.txt dosyasını günceller.
import { api } from './wix.mjs';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const URL = 'https://kur.doviz.com/garanti-bbva/amerikan-dolari';
function tr(n) { return Number(String(n).trim().replace(/\./g, '').replace(',', '.')); }
const res = await fetch(URL, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36', 'Accept-Language': 'tr-TR,tr;q=0.9' } });
if (!res.ok) { console.error('Kur sayfası açılamadı: HTTP ' + res.status); process.exit(1); }
const h = await res.text();
const pick = (attr) => { const m = h.match(new RegExp('data-socket-key="8-USD"\\s+data-socket-attr="' + attr + '"[^>]*>\\s*([0-9.,]+)\\s*<')); return m ? tr(m[1]) : NaN; };
const sell = pick('ask'), buy = pick('bid');
const tsm = h.match(/data-socket-key="8-USD"\s+data-socket-attr="ts"[^>]*>\s*([0-9]{1,2}:[0-9]{2})\s*</);
if (!(sell > 20 && sell < 200 && buy > 20 && buy <= sell)) { console.error('Kur okunamadı veya şüpheli (satış=' + sell + ', alış=' + buy + '). Hiçbir şey yazılmadı.'); process.exit(1); }
const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
const p2 = n => String(n).padStart(2, '0');
const asOf = now.getFullYear() + '-' + p2(now.getMonth() + 1) + '-' + p2(now.getDate()) + ' ' + (tsm ? tsm[1] : p2(now.getHours()) + ':' + p2(now.getMinutes()));
let old = null;
try { old = (await api('GET', '/wix-data/v2/items/usd?dataCollectionId=ExchangeRates')).dataItem.data; } catch (e) {}
const data = { code: 'USD', sell, buy, asOf, source: 'Garanti BBVA (kur.doviz.com)' };
await api('PUT', '/wix-data/v2/items/usd', { dataCollectionId: 'ExchangeRates', dataItem: { id: 'usd', data } });
const chk = (await api('GET', '/wix-data/v2/items/usd?dataCollectionId=ExchangeRates')).dataItem.data;
if (Number(chk.sell) !== sell) { console.error('Yazılan kur doğrulanamadı.'); process.exit(1); }
const txt = (Math.floor(sell * 10 + 1e-9) / 10).toFixed(1);
const prev = existsSync('kur.txt') ? readFileSync('kur.txt', 'utf8').trim() : '';
writeFileSync('kur.txt', txt + '\n');
console.log('Kur güncellendi: satış ' + (old ? old.sell : '?') + ' → ' + sell + ', alış ' + buy + ', saat ' + asOf + ', kur.txt ' + (prev || '-') + ' → ' + txt);
