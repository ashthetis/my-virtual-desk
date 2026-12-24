'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('deskApp', {
  onOpenTab: fn => ipcRenderer.on('open-tab', (_event, id, url) => fn(id, url)),
});
