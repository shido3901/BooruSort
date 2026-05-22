import { app } from 'electron'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import sharp from 'sharp'
import { getCurrentProfileId, getCurrentProfile } from "./database.js"

export async function processMedia(filePaths) {
   
    const pathList = filePaths[1]
    const profileId = getCurrentProfileId()

    let profileName = getCurrentProfile()

    profileName = profileName[0]

    console.log('media-proccess.js filePaths:', pathList)
    console.log('media-proccess.js currentProfile:', profileName)
    console.log('media-proccess.js currentId:', profileId)

    const date = new Date().toISOString().split('T')[0]
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm']

    const userDataPath = app.getPath('userData')
    const thumbnailFolder = path.join(userDataPath, profileName, 'thumbnails')

    const mediaList = []

    for (const filePath of pathList) {

      const ext = path.extname(filePath).toLowerCase()
      const extension = ext.replace('.', '')

      const hashName = crypto.createHash('md5').update(filePath).digest('hex')
      const thumbnailName = `${hashName}.jpg`;

      const length = videoExtensions.includes(ext) ? 'pending' : '0'

      if (length === '0') {

        console.log(`generating thumbnail for: ${path.basename(filePath)}`)

        await createThumbnail(filePath, thumbnailFolder, thumbnailName)
      }

      mediaList.push([
        profileId,       
        filePath,        
        thumbnailName,   
        extension,       
        length,         
        date            
      ])
    }

  console.log('Final Prepared Media Data Matrix:', mediaList)
  return mediaList

} //tag. path

export async function createThumbnail(filePath, thumbnailFolder, thumbnailName) {
  try {

    if (!fs.existsSync(filePath)) {
      console.warn(`source file not found: ${filePath}`)
      return false
    }

    if (!fs.existsSync(thumbnailFolder)) {
      fs.mkdirSync(thumbnailFolder, { recursive: true })
    }

    const outputPath = path.join(thumbnailFolder, thumbnailName)

    await sharp(filePath)
      .resize(256, 256, {
        fit: 'inside',      
        withoutEnlargement: true 
      })
      .jpeg({ quality: 80 }) 
      .toFile(outputPath)

    return true

  } catch (error) {
    
    console.error(`processing failed for ${path.basename(filePath)}:`, error.message)
    return false
  }
}