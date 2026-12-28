// Oynayan bot: gerçek kurallarla günleri oynar, zorluğu ölçer. node bot.js <gün> [tur]  (sonuç bilgi amaçlıdır)
const { open } = require('./lib'), fs = require('fs'), path = require('path');
(async () => {
  const d = +process.argv[2] || 0, n = +process.argv[3] || 4, { p, errs, close } = await open(); await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'bot-sayfa.js'), 'utf8') });
  for (const ders of [false, true]) { const o = []; for (let i = 0; i < n; i++) { const r = await p.evaluate(([d, ders]) => { SK.set.scare = false; SK.yakala = []; return botRun(d, { seen: 1023, tut: true, bag: Math.min(3, d), shoe: Math.min(2, d >> 1), stam: Math.min(2, d >> 1) }, ders); }, [d, ders]); o.push(`${r.day2 > d ? 'BİTTİ' : r.st} ${r.earned}₺ ${r.t}sn u${r.strikes} derste${r.sinif} takılma${r.stuck}${r.stuck ? JSON.stringify(r.at) : ''} [${await p.evaluate(() => SK.yakala.join())}]`); } console.log(d, ders ? 'derse giren' : 'dersi asan', o.join(' | ')); }
  if (errs.length) console.log(errs); await close();
})();
