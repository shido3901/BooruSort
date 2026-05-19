const { contextBridge, ipcRenderer, webUtils} = require('electron');


contextBridge.exposeInMainWorld('electron', {
  openProfilePage: () => ipcRenderer.send('open-profile-page'),
  closeProfilePage: (profileName) => ipcRenderer.send('close-profile-page', profileName),

  db: (type, info) => ipcRenderer.invoke('db-query', { type, info }),
  
  getFilePath: (file) => { return webUtils.getPathForFile(file) }
})