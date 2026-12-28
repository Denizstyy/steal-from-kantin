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
  // part: 'in' | 'out'. Daha önce izlendiyse doğrudan devam eder.
  play(G, day, part, cb) {
    const s = D.story[day], bit = 1 << (day * 2 + (part === 'out' ? 1 : 0));
    if (!s || G.save.seen & bit) return cb();
    G.save.seen |= bit; G.persist(); lines = s[part][1]; i = 0; done = cb; G.scene(s[part][0]); draw(G);
  }
};
}
