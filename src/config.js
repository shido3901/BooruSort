import fs from 'node:fs'
import path from 'node:path'
import { app } from 'electron'
import { setCurrentProfile, getTagCount, getCurrentProfile} from './database.js'



let booruJson = null
let recentProfile = null

const userDataPath = app.getPath('userData')
const configPath = path.join(userDataPath, 'booru.json')

export const DEFAULT_CONFIG = {
  version: "1.0.0",
  recentProfile: ['User']
}

export function initApp() {

  createJsonDefaultConfig()

  recentProfile = getRecentProfile()

  setCurrentProfile(recentProfile)

  setTitleName()

}

function createJsonDefaultConfig() {

  if (!fs.existsSync(configPath)) {

    try {
   
      fs.writeFileSync(configPath, JSON.stringify(DEFAULT_CONFIG, null, 2), 'utf-8')

      console.log('init.js: booru.json created at:', configPath)

    } catch (e) {

      console.error('init.js: Failed to create booru.json:', e)
    }

  } else {
    console.log('init.js: booru.json already exists at:', configPath);
  }
}

export function loadJson() {

  try {
    
    if (fs.existsSync(configPath)) {

      const info = fs.readFileSync(configPath, 'utf-8')
      return JSON.parse(info)
    }
    
    return DEFAULT_CONFIG

  } catch (e) {

    console.error('init.js: Failed to read booru.json:', e)
    return DEFAULT_CONFIG
  }
}

function getRecentProfile() {

  booruJson = loadJson()
  return booruJson.recentProfile
}

export function setRecentProfile(profileName) {

  try {

    

    booruJson.recentProfile = [profileName]

    fs.writeFileSync(configPath, JSON.stringify(booruJson, null, 2), 'utf-8')

    setCurrentProfile(profileName)
    
    console.log(`config.js: booru.json recentProfile: [ "${profileName}" ]`)

  } catch (e) {

    console.error('config.js failed to save recentProfile:', e.message)
  }
}

export function setTitleName() {

  recentProfile = getCurrentProfile()

  const tagCount = getTagCount()

  return `BooruSort - ${recentProfile} (${tagCount} tags)`

}

export function createFolder(profileName) {

  console.log("config.js: folder created", profileName)

  try {

    const profileFolder = path.join(userDataPath, profileName)

    const thumbnailsFolder = path.join(profileFolder, 'thumbnails')
    
    if (!fs.existsSync(thumbnailsFolder)) {
      fs.mkdirSync(thumbnailsFolder, { recursive: true })
    }

    return profileFolder

  } catch (e) {

    console.error('config.js: Could not make foldeer', e)
    
  }
}
