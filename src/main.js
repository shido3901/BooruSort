import fs from 'node:fs'
import path from 'node:path'
import started from 'electron-squirrel-startup'
import { app, BrowserWindow, Menu, ipcMain } from 'electron'
import { initDb, db, getProfiles, addProfile, deleteProfile, 
          setCurrentProfileId, addTag } from './database.js'

if (started) {
  app.quit();
}

const createWindow = () => {

  const preloadPath = path.join(app.getAppPath(), '.vite/build/preload.js');
  const mainWindow = new BrowserWindow({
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

function loadJson() {

  console.log('Testing')
 
  const userDataPath = app.getPath('userData');
  const configPath = path.join(userDataPath, 'booru.json');

  if (!fs.existsSync(configPath)) {
   
    const defaultData = {
      version: "1.0.0",
      settings: {
        theme: "dark",
        autoImport: false
      },
      recentProfiles: []
    };

    try {
   
      fs.writeFileSync(configPath, JSON.stringify(defaultData, null, 2), 'utf-8');
      console.log('booru.json successfully created at:', configPath);
    } catch (error) {
      console.error('Failed to create booru.json:', error);
    }
  } else {
    console.log('booru.json already exists at:', configPath);
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  initDb()
  loadJson()
  createWindow()

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  });
});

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


const dbQuery = {
  'get-profiles': () => getProfiles(),
  'add-profile': (name) => addProfile(name),
  'delete-profile': (name) => deleteProfile(name),

  'add-tag': (tagList) => addTag(tagList),
  'delete-tag': (tagList) => deleteTag(tagList) 
}

let currentProfile = null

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

      currentProfile = profileName
      setCurrentProfileId(profileName)

      console.log("main.js current profile:", currentProfile)
      profileWindow.close()
    }
  });
})

ipcMain.handle('get-current-profile', () => {
  return currentProfile
})
