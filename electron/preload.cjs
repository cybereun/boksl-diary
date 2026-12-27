'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const names = ['info', 'prefs', 'setPrefs', 'protect', 'unprotect', 'hide', 'quit', 'size', 'side', 'drag', 'center', 'ignore', 'open', 'checkUpdate', 'download', 'install', 'saveFile', 'backup', 'backups', 'readBackup', 'photoMissing', 'photoSave', 'photoRead', 'photoList', 'rewriteBackup', 'openBackups', 'pickFolder', 'folderCheck', 'folderList', 'folderRead', 'folderWrite', 'notifyTest', 'quiet', 'quietTest'];
const api = {}; for (const n of names) api[n] = (...a) => ipcRenderer.invoke('call', n, a).catch(e => { throw Error(String(e.message).replace(/^Error invoking remote method '[^']*': (Error: )?/, '')); });
api.on = f => { ipcRenderer.on('event', (_, ...a) => f(...a)); };
contextBridge.exposeInMainWorld('bokslNative', api);
