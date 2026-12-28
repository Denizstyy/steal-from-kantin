// Okul düzeni: ders programı, ders içeriği ve karne. Çizim ve kontrol içermez.
{
const C = SK.cfg, D = SK.data, plan = C.day.plan;
const mix = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
SK.school = {
  // t saniyesindeki dönem: i sıra, k 't' teneffüs / 'd' ders, n kaçıncı ders, left kalan, from geçen süre
  at(t) {
    let s = 0, n = 0; for (let i = 0; i < plan.length; i++) { const [k, len] = plan[i]; if (t < s + len || i === plan.length - 1) return { i, k, n, len, left: Math.max(0, s + len - t), from: t - s }; s += len; if (k === 'd') n++; }
  },
  // Günün n. dersi: konu ve karışık sırada sorular. Doğru şık veride hep ilk yazılandır.
  lesson(day, n, r = Math.random) {
    const sub = D.lessons[(day * 2 + n) % D.lessons.length];
    return { sub, qs: mix(sub.q, r).slice(0, C.lesson.questions).map(([txt, ...o]) => ({ txt, opts: mix(o, r), ok: o[0] })), asked: 0, right: 0, sat: 0, came: false, cur: null, left: 0 };
  },
  // Ders içeriğini tahtaya yazar
  board(mesh, les) {
    if (!mesh) return; const t = mesh.material.map, cv = t.image, c = cv.getContext('2d'), w = cv.width, h = cv.height, T = SK.T;
    c.fillStyle = '#23523f'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff12'; for (let i = 0; i < 9; i++) c.fillRect((i * 97) % w, (i * 41) % h, 120, 26);
    c.fillStyle = '#ffe08a'; c.font = `${h * .21}px "Paytone One"`; c.fillText(les ? T(les.sub.n) : '10-B', w * .06, h * .25); c.fillStyle = '#f3f1e2'; c.font = `${h * .18}px "Baloo 2"`;
    (les ? les.sub.board : ['Teneffüs', 'Zil çalınca yerinize!']).forEach((l, i) => c.fillText(T(l), w * .06, h * (.5 + i * .2))); t.needsUpdate = true;
  }
};
}
