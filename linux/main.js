// Linux kabuğu: oyunu kendi penceresinde açar. İnternete yalnızca "Arkadaşlarla oyna" tanıştırma sunucusu için çıkar.
const { app, BrowserWindow, Menu, session, dialog, shell } = require('electron'), path = require('path');
let autoUpdater = null;
try { ({ autoUpdater } = require('electron-updater')); }
catch (error) { console.warn('[updater] electron-updater bulunamadı; Linux kurulumunda otomatik güncelleme devre dışı.', error.message); }
const RELEASES = 'https://github.com/Denizstyy/steal-from-kantin/releases/latest';
const RELEASE_API = 'https://api.github.com/repos/Denizstyy/steal-from-kantin/releases/latest';
let updaterBusy = false, win;
const OYUN = path.join(__dirname, 'source', 'index.html');

async function linuxPackageUpdateCheck() {
  if (process.platform !== 'linux' || process.env.APPIMAGE || !app.isPackaged || updaterBusy) return;
  updaterBusy = true;
  try {
    const response = await fetch(RELEASE_API, { headers: { 'User-Agent': 'Steal-from-Kantin-Updater', 'Accept': 'application/vnd.github+json' } });
    if (!response.ok) throw new Error('GitHub ' + response.status);
    const release = await response.json();
    const latest = String(release.tag_name || '').replace(/^v/, '');
    const current = require('./package.json').version;
    if (latest && latest !== current && compareVersion(latest, current) > 0) {
      const choice = await dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme hazır', message: 'Steal from Kantin ' + latest + ' sürümü yayınlandı.', detail: 'DEB paketi sistem paket yöneticisiyle güncellenmelidir. Yeni sürüm sayfasını açabilirsin.', buttons: ['Sürümü aç', 'Daha sonra'], defaultId: 0, cancelId: 1 });
      if (choice.response === 0) await shell.openExternal(RELEASES);
    }
  } catch (e) { console.warn('[updater]', e.message); }
  finally { updaterBusy = false; }
}
function compareVersion(a, b) {
  const x = String(a).split(/[.+-]/).map(Number), y = String(b).split(/[.+-]/).map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; }
  return 0;
}
function setupUpdater() {
  if (!app.isPackaged || !autoUpdater) return;
  if (process.platform === 'linux' && !process.env.APPIMAGE) {
    setTimeout(linuxPackageUpdateCheck, 12000);
    setInterval(linuxPackageUpdateCheck, 6 * 60 * 60 * 1000);
    return;
  }
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', info => {
    dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme bulundu', message: 'Steal from Kantin ' + info.version + ' indiriliyor.', buttons: ['Tamam'] });
  });
  autoUpdater.on('update-downloaded', async info => {
    const choice = await dialog.showMessageBox(win, { type: 'info', title: 'Güncelleme hazır', message: 'Steal from Kantin ' + info.version + ' kurulum için hazır.', detail: 'Oyun yeniden başlatılacak. Kayıtların korunur.', buttons: ['Şimdi yeniden başlat', 'Kapatınca yükle'], defaultId: 0, cancelId: 1 });
    if (choice.response === 0) autoUpdater.quitAndInstall(false, true);
  });
  autoUpdater.on('error', e => console.warn('[updater]', e.message));
  const check = () => autoUpdater.checkForUpdates().catch(e => console.warn('[updater]', e.message));
  setTimeout(check, 12000);
  setInterval(check, 6 * 60 * 60 * 1000);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    const izin = p => p === 'pointerLock' || p === 'fullscreen', s = session.defaultSession;
    s.setPermissionRequestHandler((w, p, cb) => cb(izin(p))); s.setPermissionCheckHandler((w, p) => izin(p));
    s.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: !(d.url.startsWith('wss://0.peerjs.com/') || d.url.startsWith('https://api.github.com/repos/Denizstyy/steal-from-kantin/releases/')) }));
    win = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 360, backgroundColor: '#1d3a31', title: 'Steal from Kantin', icon: path.join(__dirname, 'icon.png'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
    win.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://github.com/Denizstyy/steal-from-kantin/releases/')) shell.openExternal(url); return { action: 'deny' }; }); win.webContents.on('will-navigate', (e, url) => { e.preventDefault(); if (url.startsWith('https://github.com/Denizstyy/steal-from-kantin/releases/')) shell.openExternal(url); });
    win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
    win.loadFile(OYUN);
    setupUpdater();
  });
}
