// Kayıt ve ayarlar. V3 anahtarı korunur: eski kayıtlar olduğu gibi açılır.
{
const KEY = 'steal-from-kantin-1', SET = 'steal-from-kantin-ayar', C = SK.cfg;
const int = (v, lo, hi, def = lo) => { v = typeof v === 'number' ? v : NaN; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : def; };
const num = (v, lo, hi, def) => typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : def;
const one = (v, list, def) => list.includes(v) ? v : def;
const SON = ['truth', 'board', 'apprentice'];
const fresh = () => ({ day: 0, money: 0, bag: 0, shoe: 0, stam: 0, pass: 0, done: false, v: 4, seen: 0, tut: false, quests: 0, veli: 0, ending: '', sonlar: 0, nk: 0, no: 0, nm: 0 });
function clean(o) { // her alanı doğrular; bilinmeyeni atar
  if (!o || typeof o !== 'object' || Array.isArray(o)) return fresh();
  const day = int(o.day, 0, 9999);
  return { day, money: int(o.money, 0, 9999999), bag: int(o.bag, 0, C.up.bag.length), shoe: int(o.shoe, 0, C.up.shoe.length), stam: int(o.stam, 0, C.up.stam.length), pass: int(o.pass, 0, 1), done: o.done === true || day >= 5,
    v: 4, seen: int(o.seen, 0, 1023, o.v === 4 ? 0 : (1 << Math.min(day, 5) * 2) - 1), tut: o.v === 4 ? o.tut === true : day > 0 || int(o.money, 0, 9999999) > 0, quests: int(o.quests, 0, 99999), veli: int(o.veli, 0, 1), nk: int(o.nk, 0, 999), no: int(o.no, 0, 999), nm: int(o.nm, 0, 999), ending: one(o.ending, SON, ''), sonlar: int(o.sonlar, 0, 7) | 1 << SON.indexOf(o.ending) + 1 >> 1 };
}
const get = k => { try { return localStorage.getItem(k); } catch (e) { SK.sys.note('depo', e.message); S.ok = false; return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); S.ok = true; return true; } catch (e) { SK.sys.note('depo', e.message); S.ok = false; return false; } };
const defs = { lang: 'tr', music: .6, sfx: .9, sensT: 1, sensM: 1, quality: 'auto', btn: 1, left: false, scare: true, ad: '' };
const S = SK.store = {
  KEY, SET, ok: true, clean, fresh,
  load() { const raw = get(KEY); if (!raw) return fresh(); try { return clean(JSON.parse(raw)); } catch (e) { SK.sys.note('kayıt', 'bozuk kayıt yedeklendi'); set(KEY + '-bozuk', raw); return fresh(); } },
  write(s) { return set(KEY, JSON.stringify(clean(s))); },
  erase() { try { localStorage.removeItem(KEY); } catch (e) { SK.sys.note('depo', e.message); } },
  cleanSettings(o) { o = o && typeof o === 'object' ? o : {}; return { lang: one(o.lang, ['tr', 'en'], defs.lang), music: num(o.music, 0, 1, defs.music), sfx: num(o.sfx, 0, 1, defs.sfx), sensT: num(o.sensT, .3, 2.5, defs.sensT), sensM: num(o.sensM, .3, 2.5, defs.sensM), quality: one(o.quality, ['auto', 'low', 'med', 'high'], defs.quality), btn: num(o.btn, .8, 1.3, defs.btn), left: o.left === true, scare: o.scare !== false, ad: typeof o.ad === 'string' ? o.ad.replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 12) : '' }; },
  loadSettings() { try { return S.cleanSettings(JSON.parse(get(SET) || '{}')); } catch (e) { return { ...defs }; } },
  writeSettings(o) { return set(SET, JSON.stringify(S.cleanSettings(o))); }
};
SK.set = S.loadSettings();
}
