const { contextBridge, ipcRenderer, webUtils} = require('electron');

contextBridge.exposeInMainWorld('electron', {

  consoleLog: (msg) => ipcRenderer.send('console-log', msg),

  db: (type, info) => ipcRenderer.invoke('db-query', { type, info }),

  openProfilePage: () => ipcRenderer.send('open-profile-page'),
  closeProfilePage: (profileName) => ipcRenderer.send('close-profile-page', profileName),
  
  getFilePath: (file) => { return webUtils.getPathForFile(file) },

  startDrag: (fileId) => ipcRenderer.send('start-drag', fileId)
})

