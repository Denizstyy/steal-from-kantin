// Kısa, atlanabilir diyalog sahneleri.
{
const D = SK.data;
let lines = null, i = 0, done = null;
function draw(G) {
  const [who, text] = lines[i], el = document.getElementById('ui'); el.className = 'scene'; el.textContent = ''; document.getElementById('hud').hidden = true;
  const box = document.createElement('div'), im = new Image(), body = document.createElement('div'), b = document.createElement('b'), p = document.createElement('p'), row = document.createElement('div'), sk = document.createElement('button'), nx = document.createElement('button');
  box.className = 'talk'; im.src = G.portraits[who]; im.alt = ''; b.textContent = SK.T(D.names[who]); p.textContent = SK.T(text, ...(lines[i][2] || [])); row.className = 'btns';
  sk.id = 'skip'; sk.className = 'quiet'; sk.textContent = SK.T('Geç'); nx.id = 'next'; nx.className = 'red'; nx.textContent = i < lines.length - 1 ? SK.T('Devam') : SK.T('Tamam');
  sk.onclick = e => { e.stopPropagation(); end(); }; nx.onclick = e => { e.stopPropagation(); next(G); }; box.onclick = () => next(G);
  row.append(sk, nx); body.append(b, p, row); box.append(im, body); el.append(box); G.sound('click');
}
function next(G) { if (!lines) return; if (++i < lines.length) draw(G); else end(); }
function end() { if (!lines) return; const d = done; lines = done = null; document.getElementById('ui').className = ''; d(); }
SK.story = {
  get active() { return !!lines; }, next, end,
  // hikâye dışı konuşma ve seçim (veli görüşmesi)
  say(G, view, l, cb) { lines = l; i = 0; done = cb; G.scene(view); draw(G); },
  pick(G, who, text, opts, cb) {
    const el = document.getElementById('ui'), box = document.createElement('div'), im = new Image(), body = document.createElement('div'), p = document.createElement('b'), row = document.createElement('div'); el.className = 'scene'; el.textContent = ''; document.getElementById('hud').hidden = true;
    box.className = 'talk sec'; im.src = G.portraits[who]; im.alt = ''; p.textContent = SK.T(text); row.className = 'btns';
    opts.forEach((o, k) => { const b = document.createElement('button'); b.id = 'sec' + k; b.textContent = SK.T(o); b.onclick = () => { G.sound('click'); cb(k); }; row.append(b); }); body.append(p, row); box.append(im, body); el.append(box);
  },
  final(G, cb) {
    const endings = [
      { id: 'truth', title: 'Gerçeği ortaya çıkar', text: 'Rıza Usta, yıllardır biriktirdiği tarif defterini jüriye gösteriyor. Müdür yardımcısının kantini kapatma planı ortaya çıkıyor. Öğrenciler imza topluyor ve kantin okulun desteğiyle açık kalıyor.', lines: [['ece', 'Herkesin gerçeği bilmesi gerekiyordu. Artık Rıza Usta yalnız değil.'], ['k', 'Bu kantin sadece tost satmıyor evlat. Anı biriktiriyor.']] },
      { id: 'board', title: 'Müdüre kanıtları sun', text: 'Gizli planı ve yazışmaları okul yönetimine teslim ediyorsun. Müdür yardımcısı görevinden alınıyor; Rıza Usta kantinin işletmesini resmen devralıyor.', lines: [['m', 'Planımın ortaya çıkacağını düşünmemiştim...'], ['k', 'Hakkımızı aradık ve kazandık. Bundan sonra her şey açık olacak.']] },
      { id: 'apprentice', title: 'Rıza Usta’nın çırağı ol', text: 'Rıza Usta’ya yardım etmeyi seçiyorsun. Okul sonrası kantinde çalışıp tarifleri öğreniyorsun. Yıllar sonra Altın Tost’un yeni ustası olarak tezgâhın başına geçiyorsun.', lines: [['k', 'Madem bu kadar meraklısın, yarın erkenden gel. Sana işin sırrını öğreteceğim.'], ['ece', 'Bence sana şimdiden Usta diye seslenmeye başlayalım!']] }
    ];
    G.scene(D.story[4].out[0]);
    SK.story.pick(G, 'ece', 'Şimdi ne yapacaksın? Bu karar kantinin geleceğini belirleyecek.', endings.map(e => e.title), k => {
      const e = endings[k], el = document.getElementById('ui');
      G.save.ending = e.id; G.save.sonlar |= 1 << k; G.persist();
      SK.story.say(G, 'lobi', e.lines, () => {
        const box = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button');
        box.className = 'talk'; p.textContent = SK.T(e.text); b.className = 'red'; b.textContent = SK.T('Sonucu gör'); b.onclick = cb;
        box.append(p, b); el.textContent = ''; el.className = 'scene'; el.append(box);
      });
    });
  },
  // part: 'in' | 'out'. Daha önce izlendiyse doğrudan devam eder.
  play(G, day, part, cb) {
    const s = D.story[day], bit = 1 << (day * 2 + (part === 'out' ? 1 : 0));
    if (!s || G.save.seen & bit) return cb();
    G.save.seen |= bit; G.persist(); lines = s[part][1]; i = 0; done = cb; G.scene(s[part][0]); draw(G);
  }
};
}
