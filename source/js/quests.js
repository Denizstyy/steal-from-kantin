// Günlük isteğe bağlı görev ve etkinlikler.
{
const D = SK.data; let q = null, n = 0, over = false;
SK.quests = {
  get now() { return q; }, get n() { return n; }, get done() { return over; },
  def: day => day < D.quests.length ? D.quests[day] : D.extraQuests[day % D.extraQuests.length],
  event: day => day === 4 ? D.fair : day > 4 ? D.extraEvents[day % D.extraEvents.length] : null,
  value(id, day) { const e = SK.quests.event(day), v = SK.items[id].val; return e && e.item === id ? Math.round(v * e.mul) : v; },
  start(day) { q = SK.quests.def(day); n = 0; over = false; },
  // olay bildirir; görev bu anda tamamlandıysa ödülü döndürür
  emit(ev, item) { if (!q || over || q.ev !== ev || q.item && q.item !== item) return 0; if (++n < q.n) return 0; over = true; return q.pay; },
  text() { return q ? SK.T(q.txt) + (q.n > 1 ? ` (${n}/${q.n})` : '') : ''; }
};
}
