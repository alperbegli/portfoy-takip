// Portföy Defteri - fiyat servisi (Vercel serverless function)
// GET /api/prices?items=BIST:THYAO,ABD:VOO,TEFAS:AFT,FX:USD,ALTIN:GRAM
// Her zaman USD/TRY ve EUR/TRY kurlarını da döner.

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const OZ_GRAM = 31.1034768;
const MAX_ITEMS = 40;

async function yahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=5d&interval=1d`;
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
  if (r.status === 404) throw new Error('Kod bulunamadı');
  if (!r.ok) throw new Error(`Kaynak yanıt vermedi (${r.status})`);
  const j = await r.json();
  const m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
  const price = m && m.regularMarketPrice;
  if (!(price > 0)) throw new Error('Fiyat bulunamadı');
  return { price, currency: m.currency || null, time: m.regularMarketTime ? m.regularMarketTime * 1000 : Date.now() };
}

function trDate(d) {
  // dd.mm.yyyy, İstanbul saatine göre
  return d.toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul', day: '2-digit', month: '2-digit', year: 'numeric' });
}

async function tefas(code) {
  const end = new Date();
  const start = new Date(Date.now() - 14 * 864e5);
  for (const fontip of ['YAT', 'EMK', 'BYF']) {
    const body = new URLSearchParams({
      fontip, sfontur: '', fonkod: code, fongrup: '',
      bastarih: trDate(start), bittarih: trDate(end), fonturkod: '', fonunvantip: ''
    });
    let r;
    try {
      r = await fetch('https://www.tefas.gov.tr/api/DB/BindHistoryInfo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Requested-With': 'XMLHttpRequest',
          'Origin': 'https://www.tefas.gov.tr',
          'Referer': 'https://www.tefas.gov.tr/TarihselVeriler.aspx',
          'User-Agent': UA
        },
        body
      });
    } catch (e) { continue; }
    if (!r.ok) continue;
    let j;
    try { j = await r.json(); } catch (e) { continue; }
    const rows = (j && Array.isArray(j.data) ? j.data : []).filter(x => Number(x.FIYAT) > 0);
    if (rows.length) {
      rows.sort((a, b) => Number(b.TARIH) - Number(a.TARIH));
      return { price: Number(rows[0].FIYAT), currency: 'TRY', time: Number(rows[0].TARIH) || Date.now() };
    }
  }
  throw new Error('TEFAS\'ta fon bulunamadı');
}

module.exports = async function handler(req, res) {
  const raw = String((req.query && req.query.items) || '');
  const items = [...new Set(raw.split(',').map(s => s.trim().toUpperCase()).filter(Boolean))].slice(0, MAX_ITEMS);

  // Kurlar her zaman lazım
  const fx = {};
  const fxJobs = ['USD', 'EUR'].map(async c => {
    try { fx[c] = (await yahoo(`${c}TRY=X`)).price; } catch (e) { fx[c] = null; }
  });
  await Promise.all(fxJobs);

  const prices = {};
  await Promise.all(items.map(async key => {
    const m = key.match(/^(BIST|ABD|TEFAS|FX|ALTIN):([A-Z0-9.\-^]{1,15})$/);
    if (!m) { prices[key] = { error: 'Geçersiz kod' }; return; }
    const [, src, code] = m;
    try {
      if (src === 'BIST') prices[key] = await yahoo(code.endsWith('.IS') ? code : `${code}.IS`);
      else if (src === 'ABD') prices[key] = await yahoo(code);
      else if (src === 'TEFAS') prices[key] = await tefas(code);
      else if (src === 'FX') {
        if (code === 'USD' || code === 'EUR') {
          if (!fx[code]) throw new Error('Kur alınamadı');
          prices[key] = { price: fx[code], currency: 'TRY', time: Date.now() };
        } else prices[key] = { ...(await yahoo(`${code}TRY=X`)), currency: 'TRY' };
      } else if (src === 'ALTIN') {
        // Gram altın ≈ ons altın (USD) × USD/TRY ÷ 31,1035
        const oz = await yahoo('GC=F');
        if (!fx.USD) throw new Error('Kur alınamadı');
        prices[key] = { price: oz.price * fx.USD / OZ_GRAM, currency: 'TRY', time: oz.time };
      }
    } catch (e) {
      prices[key] = { error: e.message || 'Hata' };
    }
  }));

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  res.status(200).json({ at: Date.now(), fx, prices });
};
