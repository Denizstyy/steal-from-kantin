// Linux kabuğu: oyunu kendi penceresinde açar. İnternete yalnızca "Arkadaşlarla oyna" tanıştırma sunucusu için çıkar.
const { app, BrowserWindow, Menu, session } = require('electron'), path = require('path');
const OYUN = path.join(__dirname, 'source', 'index.html');
if (!app.requestSingleInstanceLock()) app.quit();
else {
  let win;
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    const izin = p => p === 'pointerLock' || p === 'fullscreen', s = session.defaultSession;
    s.setPermissionRequestHandler((w, p, cb) => cb(izin(p))); s.setPermissionCheckHandler((w, p) => izin(p));
    s.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: !d.url.startsWith('wss://0.peerjs.com/') }));
    win = new BrowserWindow({ width: 1280, height: 720, minWidth: 640, minHeight: 360, backgroundColor: '#1d3a31', title: 'Steal from Kantin', icon: path.join(__dirname, 'icon.png'), webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); win.webContents.on('will-navigate', e => e.preventDefault());
    win.webContents.on('before-input-event', (e, k) => { if (k.type === 'keyDown' && k.key === 'F11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
    win.loadFile(OYUN);
  });
}
