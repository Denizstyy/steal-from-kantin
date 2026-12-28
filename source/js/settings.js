// Ayarlar ekranı.
{
const T = s => SK.T(s);
SK.settings = {
  apply(G) { // DOM'a yansıyan ayarlar
    const s = SK.set, b = document.body; b.classList.toggle('lefty', s.left); document.documentElement.style.setProperty('--ks', s.btn);
    SK.audio.volume(s.music, s.sfx); if (G) G.quality();
  },
  open(G, back) {
    const s = SK.set, save = () => { SK.store.writeSettings(s); SK.settings.apply(G); };
    const range = (id, label, k, a, b) => `<label for="${id}">${T(label)}<output id="${id}o">%${Math.round(s[k] * 100)}</output><input type="range" id="${id}" min="${a}" max="${b}" step=".05" value="${s[k]}"></label>`;
    const seg = (id, label, list, cur) => `<div class="seg" role="group" aria-label="${T(label)}"><span>${T(label)}</span><div>${list.map(([v, n]) => `<button data-k="${id}" data-v="${v}" aria-pressed="${String(cur) === v}">${T(n)}</button>`).join('')}</div></div>`;
    G.show(`<div class="card set"><h2>${T('Ayarlar')}</h2>
      ${seg('lang', 'Dil', [['tr', 'Türkçe'], ['en', 'English']], s.lang)}${seg('quality', 'Grafik', [['auto', 'Otomatik'], ['low', 'Düşük'], ['med', 'Orta'], ['high', 'Yüksek']], s.quality)}
      ${range('s-m', 'Müzik', 'music', 0, 1)}${range('s-s', 'Ses efektleri', 'sfx', 0, 1)}${range('s-t', 'Dokunmatik bakış hızı', 'sensT', .3, 2.5)}${range('s-f', 'Fare bakış hızı', 'sensM', .3, 2.5)}${range('s-b', 'Düğme boyutu', 'btn', .8, 1.3)}
      ${seg('left', 'Kontrol yerleşimi', [['false', 'Sağ elli'], ['true', 'Sol elli']], s.left)}
      ${seg('scare', 'Jumpscare', [['true', 'Açık'], ['false', 'Kapalı']], s.scare)}
      <div><button id="s-tut" class="quiet">${T('Öğreticiyi yeniden göster')}</button></div><p class="diag" id="diag"></p><div class="btns"><button id="go" class="red">${T('Tamam')}</button></div></div>`);
    document.getElementById('diag').textContent = G.diag();
    for (const [id, k] of [['s-m', 'music'], ['s-s', 'sfx'], ['s-t', 'sensT'], ['s-f', 'sensM'], ['s-b', 'btn']]) { const e = document.getElementById(id); e.oninput = () => { s[k] = +e.value; document.getElementById(id + 'o').textContent = '%' + Math.round(s[k] * 100); save(); }; if (k === 'sfx') e.onchange = () => G.sound('grab'); }
    document.querySelectorAll('.set [data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; s[k] = k === 'left' || k === 'scare' ? v === 'true' : v; if (k === 'lang') { SK.setLang(v); SK.takim.yaz(); } save(); const y = document.getElementById('ui').scrollTop; SK.settings.open(G, back); document.getElementById('ui').scrollTop = y; });
    G.on('go', back); G.on('s-tut', () => { G.save.tut = false; G.persist(); document.getElementById('s-tut').textContent = T('Sonraki günde gösterilecek'); });
  }
};
}
