// Jumpscare'ler: kameranın önüne atlayan yüz, kısa ve ayarlardan kapatılabilir. Yanıp sönen ışık ve kan yoktur.
{
const LEN = .85, faces = {}; let cur = null, t = 0, done = null, dark = null, used = {}, cool = 0;
SK.scare = {
  get on() { return !!cur; }, get kind() { return cur; }, used: k => !!used[k],
  mark(k) { used[k] = true; }, reset() { used = {}; cool = 0; }, tick(dt) { cool -= dt; },
  // Günde bir kez, en az C.scare.gap saniye arayla. p: olasılık
  ready(k, p = 1) { return SK.set.scare && !cur && cool <= 0 && !used[k] && Math.random() < p; },
  start(kind, cam, cb) {
    used[kind] = true; cool = SK.cfg.scare.gap; cur = kind; t = 0; done = cb;
    if (!dark) { dark = new THREE.Mesh(new THREE.SphereGeometry(6, 12, 8), new THREE.MeshBasicMaterial({ color: '#07060a', side: 1, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false })); dark.renderOrder = 998; dark.frustumCulled = false; dark.onAfterRender = r => r.clearDepth(); }
    let f = faces[kind]; if (!f) { f = faces[kind] = SK.face(kind); f.material = f.material.clone(); f.material.transparent = true; f.renderOrder = 999; f.frustumCulled = false; }
    cam.add(dark, f); SK.scare.update(0, cam, false); SK.audio.sfx.scare();
  },
  update(dt, cam, calm) { // bitince true
    if (!cur) return false; t += dt; const f = faces[cur], k = Math.min(1, t / .16), e = 1 - Math.pow(1 - k, 3), sh = calm ? 0 : Math.max(0, 1 - t / LEN);
    f.position.set(Math.sin(t * 71) * .025 * sh, -1.6 + Math.sin(t * 93) * .025 * sh, -3 + e * 2.32 + Math.min(.1, t * .12)); f.rotation.set(calm ? 0 : Math.sin(t * 50) * .05 * sh, 0, calm ? 0 : Math.sin(t * 43) * .07 * sh);
    dark.material.opacity = Math.min(.94, t * 9); if (t < LEN) return false; cam.remove(dark, f); cur = null; const cb = done; done = null; if (cb) cb(); return true;
  },
  stop(cam) { if (cur) { cam.remove(dark, faces[cur]); cur = done = null; } }
};
}
