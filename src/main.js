import fs from 'node:fs'
import { pathToFileURL } from 'url'
import path from 'node:path'
import started from 'electron-squirrel-startup'
import { initApp, setTitleName, setRecentProfile, createFolder } from './config.js'
import { app, BrowserWindow, Menu, ipcMain, protocol, net, nativeImage} from 'electron'
import crypto from 'crypto'

import { initDb, db, getProfileList, getCurrentProfile, addProfile, 
  deleteProfile, addTag, deleteTag, addFileTag, insertMedia, linkTagsToFiles, 
  getTagList, getFilesByTag, getFileDetails, searchTags, getFilesByTags } from './database.js'

import { processMedia } from './process-media.js'

if (started) {
  app.quit();
}

let mainWindow = null

protocol.registerSchemesAsPrivileged([
  { scheme: 'thumb', privileges: { standard: true, secure: true } }
])

function updateTitle() {
  name = setTitleName()
  mainWindow.setTitle(name)
}

function openViewer(fileId) {

  const baseUrl = BrowserWindow.getFocusedWindow().webContents.getURL().split('#')[0]

  const viewer = new BrowserWindow({
    width: 1100,
    height: 750,
    backgroundColor: '#08306b',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  })

  viewer.loadURL(`${baseUrl}#viewer/${fileId}`)
}
const createWindow = () => {

  const preloadPath = path.join(app.getAppPath(), '.vite/build/preload.js');
  
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    backgroundColor: '#08306b',
    webPreferences: {
      preload: preloadPath, 
      contextIsolation: true,
      nodeIntegration: false,

    },
  });

  mainWindow.setMenu(null)
  
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  //Open the DevTools.
  //mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  initDb() 
  initApp()

  protocol.handle('thumb', (request) => {
    const fileName = path.basename(decodeURIComponent(new URL(request.url).pathname))
    const profileName = getCurrentProfile()[0]
    const filePath = path.join(app.getPath('userData'), profileName, 'thumbnails', fileName)
    return net.fetch(pathToFileURL(filePath).toString())
  })

  protocol.handle('media', (request) => {
    const fileId = Number(new URL(request.url).pathname.slice(1))
    const file = getFileDetails(fileId)
    if (!file) return new Response('Not found', { status: 404 })
    return net.fetch(pathToFileURL(file.path).toString())
  })

  createWindow()

  updateTitle()

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  });
});

protocol.registerSchemesAsPrivileged([
  { scheme: 'thumb', privileges: { standard: true, secure: true } },
  { scheme: 'media', privileges: { standard: true, secure: true } }
])

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.

ipcMain.handle('db-query', async (event, { type, info }) => {

    const query = dbQuery[type]

    if (query) {
        return query(info)
    } else {
        console.error(`query type "${type}" not found`)
    }
})

ipcMain.on('start-drag', (event, fileId) => {
  const file = getFileDetails(fileId)
  if (!file) return

  const hashName = crypto.createHash('md5').update(file.path).digest('hex')
  const thumbPath = path.join(app.getPath('userData'), getCurrentProfile()[0], 'thumbnails', `${hashName}.jpg`)
  const icon = nativeImage.createFromPath(thumbPath).resize({ width: 64 })

  event.sender.startDrag({ file: file.path, icon })
})

const dbQuery = {
  'get-profiles': () => getProfileList(),
  'add-profile': (name) => addProfile(name),
  'delete-profile': (name) => deleteProfile(name),
  'create-folder': (profileName) => createFolder(profileName),

  'add-tag': (tagList) => {addTag(tagList); updateTitle()},
  'delete-tag': (tagList) => deleteTag(tagList), 
  'get-tags': () => getTagList(),

  'process-file-tag': async (fileTagList) => {
    const [tagList] = fileTagList
    const mediaList = await processMedia(fileTagList)
    insertMedia(mediaList)
    linkTagsToFiles(tagList, mediaList)
  },

  'get-files-by-tag': (tagId) => getFilesByTag(tagId),
  'open-viewer': (fileId) => openViewer(fileId),
  'get-file-details': (fileId) => getFileDetails(fileId),
  'search-tags': (query) => searchTags(query),
  'get-files-by-tags': (tagNames) => getFilesByTags(tagNames),


}

ipcMain.on('open-profile-page', () => {

  const preloadPath = path.join(app.getAppPath(), '.vite/build/preload.js');
  const profileWindow = new BrowserWindow({
    width: 400,
    height: 600,
    resizable: false,
    title: "Select Profile",
    backgroundColor: '#08306b',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    profileWindow.loadURL(`${MAIN_WINDOW_VITE_DEV_SERVER_URL}#profiles`);
  } else {
    profileWindow.loadFile(path.join(app.getAppPath(), `.vite/renderer/${MAIN_WINDOW_VITE_NAME}/index.html`), {
      hash: 'profiles'
    })
  }

  ipcMain.once('close-profile-page', (event, profileName) => {
    if (!profileWindow.isDestroyed()) {

      setRecentProfile(profileName)
      updateTitle()

      profileWindow.close()
    }
  });
})

ipcMain.on('console-log', (event, msg) => {
  console.log(msg)
})