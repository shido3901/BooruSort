import crypto from 'crypto'
import pathModule from 'path'

import { getCurrentProfileId } from "./database"

export async function processMedia(filePaths) {
   
    const pathList = filePaths[1]

    profileId = getCurrentProfileId()

    console.log('media-proccess.js filePaths:', pathList)

    const date = new Date().toISOString().split('T')[0]

   
    const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm']

    const mediaDataMatrix = pathList.map((filePath) => {
   
    const ext = pathModule.extname(filePath).toLowerCase()
    const extension = ext.replace('.', '');

    const hashName = crypto.createHash('md5').update(filePath).digest('hex')
    const thumbnailName = `${hashName}.${extension}`

    const length = videoExtensions.includes(ext) ? 'pending' : '0'

    return [
      profileId,       // profile_id
      filePath,        // path
      thumbnailName,   // thumbnail_name
      extension,       // type
      length,          // length
      date             // date
    ]
  })

  // This is your final variable containing the exact layout you requested!
  console.log('Final Prepared Media Data Matrix:', mediaDataMatrix);


} //tag. path