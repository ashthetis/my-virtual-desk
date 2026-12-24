'use strict';
const { app, BrowserWindow, session, shell } = require('electron');
const path = require('path');

const isWeb = url => /^https?:\/\//i.test(url);
let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 880, minWidth: 720, minHeight: 480,
    title: 'My Virtual Desk', backgroundColor: '#101a19',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), webviewTag: true, contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  win.loadFile('index.html');
  win.on('closed', () => { win = null; });
}

app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() === 'webview') {
    // Links that ask for a new tab become a tab in the same panel. Pop-ups with
    // their own size, such as sign-in windows, open as real windows.
    contents.setWindowOpenHandler(({ url, disposition }) => {
      if (disposition === 'new-window') return { action: 'allow' };
      if (win && isWeb(url)) win.webContents.send('open-tab', contents.id, url);
      return { action: 'deny' };
    });
    return;
  }
  // The desk itself never leaves its own page. "Open in browser" uses your normal browser.
  contents.on('will-attach-webview', (event, prefs, params) => {
    delete prefs.preload;
    prefs.nodeIntegration = false; prefs.contextIsolation = true; prefs.sandbox = true;
    if (!isWeb(params.src)) event.preventDefault();
  });
  if (win && contents !== win.webContents) return; // a sign-in window opened by a page
  contents.setWindowOpenHandler(({ url }) => { if (isWeb(url)) shell.openExternal(url); return { action: 'deny' }; });
  contents.on('will-navigate', (event, url) => { if (!url.startsWith('file:')) event.preventDefault(); });
});

app.whenReady().then(() => {
  // Web pages may go full screen and copy text. Camera, microphone, location and the rest are refused.
  const allowed = ['fullscreen', 'clipboard-sanitized-write'];
  const pages = session.fromPartition('persist:desk');
  pages.setPermissionRequestHandler((_contents, permission, done) => done(allowed.includes(permission)));
  pages.setPermissionCheckHandler((_contents, permission) => allowed.includes(permission));
  createWindow();
  app.on('activate', () => { if (!win) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
