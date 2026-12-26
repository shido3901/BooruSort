import Database from 'better-sqlite3'
import path from 'node:path'
import fs from 'node:fs'
import { app } from 'electron'

let db
let currentProfileId = null
let currentProfileName = null

function initDb() {

    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'media.db')
    const userFolderPath = path.join(userDataPath, 'User')
   
    let newProfile = false
    
    if (!fs.existsSync(userFolderPath)) {
        fs.mkdirSync(userFolderPath, { recursive: true })
        
        newProfile = true
    }
    
    db = new Database(dbPath);
    db.pragma('foreign_keys = ON');
    
    const createTables = db.transaction(() => {

        db.prepare(`
            CREATE TABLE IF NOT EXISTS profile (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL
            )
        `).run()

        db.prepare(`
            CREATE TABLE IF NOT EXISTS tags (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                profile_id INTEGER,
                count INTEGER DEFAULT 0,
                FOREIGN KEY(profile_id) REFERENCES profile(id) ON DELETE CASCADE,
                UNIQUE(profile_id, name)  
            )
        `).run()

        db.prepare(`
            CREATE TABLE IF NOT EXISTS media (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                profile_id INTEGER,
                path TEXT NOT NULL,
                thumbnail_name TEXT NOT NULL,
                type TEXT NOT NULL,
                length TEXT,
                date TEXT NOT NULL,
                FOREIGN KEY(profile_id) REFERENCES profile(id) ON DELETE CASCADE,
                UNIQUE(profile_id, path)
            )
        `).run()

        db.prepare(`
            CREATE TABLE IF NOT EXISTS file_tags (
                file_id INTEGER,
                tag_id INTEGER,
                PRIMARY KEY(file_id, tag_id),
                FOREIGN KEY(file_id) REFERENCES media(id) ON DELETE CASCADE,
                FOREIGN KEY(tag_id) REFERENCES tags(id) ON DELETE CASCADE
            )
        `).run()

    });

    createTables();
    console.log("Database initialized at ", dbPath);

    //TO DO: Check BOTH User Folder and Db file

    if (newProfile) {
        console.log("Creating profile")
        const dbStatement = db.prepare('INSERT OR IGNORE INTO profile (name) VALUES (?)')

        dbStatement.run("User")
        
        console.log("Boolean check passed: Added default 'User' to profile table.")
    }

    return db
}

function getProfileList() {
  return db.prepare('SELECT * FROM profile').all()
}

function getCurrentProfile() {
  return currentProfileName
}

function getCurrentProfileId () {
  return currentProfileId
}

function setCurrentProfile (profileName) {
  currentProfileName = profileName
  setCurrentProfileId(profileName)
}

function setCurrentProfileId(currentProfile) {

    const row = db.prepare('SELECT id FROM profile WHERE name = ?').get(currentProfile)
    currentProfileId = row.id

    console.log(`database.js set id "${currentProfileId}" on profile "${currentProfile}"`)

}

function addProfile(name) {

  try {
    const dbStatement = db.prepare('INSERT INTO profile (name) VALUES (?)')
    const info = dbStatement.run(name)
    
    return { success: true, id: info.lastInsertRowid }

  } catch (e) {

    console.error("Database Error:", e)
    return { success: false, error: e.message }
  }
}

function deleteProfile(name) {

  try {

    const dbStatement = db.prepare('DELETE FROM profile WHERE name = ?')
    const info = dbStatement.run(name)
    
    if (info.changes > 0) {
      return { success: true }

    } else {
      return { success: false, error: "Profile not found." }
    }

  } catch (err) {

    console.error("Database Error:", err)
    return { success: false, error: err.message }
  }
}

function addTag(tagList) {
   
    console.log('database.js tag list:', tagList)

    const profileId = currentProfileId

    const dbStatement = db.prepare(`INSERT OR IGNORE INTO tags (name, profile_id, count) VALUES (?, ?, 0)`)

    const insertDb = db.transaction((tags, pid) => {
      for (const tag of tags) {
        dbStatement.run(tag, pid)
      }
    })

    insertDb(tagList, profileId)

    console.log('database.js: added tags to', currentProfileName)

}

function getTagCount() {

    const dbStatement = db.prepare(`
      SELECT COUNT(*) as total 
      FROM tags 
      WHERE profile_id = ?
    `);
    
    const row = dbStatement.get(currentProfileId)
    return row.total
}

function deleteTag() {
  return null;
}

function addFileTag(fileTagList) {

  console.log('database.js fileTagList:', fileTagList)

  const pathList = fileTagList[1]
  
 

}

export function insertMedia(mediaList) {
  
  const statement = db.prepare(`
    INSERT OR IGNORE INTO media
      (profile_id, path, thumbnail_name, type, length, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  db.transaction((rows) => {
    for (const row of rows) {
      statement.run(...row)
    }
  })(mediaList)

  console.log('database.js: processed media rows:', mediaList.length)
}

function linkTagsToFiles(tagList, mediaList) {

  const getFile = db.prepare(`SELECT id FROM media WHERE path = ? AND profile_id = ?`)
  const getTag = db.prepare(`SELECT id FROM tags WHERE name = ? AND profile_id = ?`)
  const link = db.prepare(`INSERT OR IGNORE INTO file_tags (file_id, tag_id) VALUES (?, ?)`)
  const bumpCount = db.prepare(`UPDATE tags SET count = count + 1 WHERE id = ?`)

  db.transaction(() => {
    for (const [profileId, filePath] of mediaList) {
      const file = getFile.get(filePath, profileId)
      if (!file) {
        console.log('not in media table:', filePath)
        continue
      }

      for (const name of tagList) {
        const tag = getTag.get(name, profileId)
        if (!tag) continue

        const result = link.run(file.id, tag.id)
        if (result.changes) bumpCount.run(tag.id) // only count new links
      }
    }
  })()
}

function getTagList() {
  return db
    .prepare(`SELECT id, name, count FROM tags WHERE profile_id = ? ORDER BY name`)
    .all(currentProfileId)
}

function getFilesByTag(tagId) {

  return db
    .prepare(`
      SELECT media.id, media.path AS path, media.thumbnail_name AS thumbnailName
      FROM file_tags
      JOIN media ON media.id = file_tags.file_id
      WHERE file_tags.tag_id = ? AND media.profile_id = ?
    `)
    .all(tagId, getCurrentProfileId())
}

export function getFilesByTags(tagNames) {
  const names = [...new Set(tagNames)] // ignore repeated tags
  if (names.length === 0) return []

  const profileId = getCurrentProfileId()
  const placeholders = names.map(() => '?').join(', ')

  // use the same media column names as your working getFilesByTag
  return db
    .prepare(`
      SELECT media.id, media.path AS path, media.thumbnail_name AS thumbnailName
      FROM media
      JOIN file_tags ON file_tags.file_id = media.id
      JOIN tags ON tags.id = file_tags.tag_id
      WHERE media.profile_id = ? AND tags.profile_id = ? AND tags.name IN (${placeholders})
      GROUP BY media.id
      HAVING COUNT(DISTINCT tags.id) = ?
    `)
    .all(profileId, profileId, ...names, names.length)
}

function getFileDetails(fileId) {

  const file = db
    .prepare(`SELECT id, path AS path FROM media WHERE id = ? AND profile_id = ?`)
    .get(fileId, getCurrentProfileId())

  if (!file) return null

  const tags = db
    .prepare(`
      SELECT tags.id, tags.name
      FROM tags
      JOIN file_tags ON file_tags.tag_id = tags.id
      WHERE file_tags.file_id = ?
      ORDER BY tags.name
    `)
    .all(fileId)

  return { ...file, tags }
}

export function searchTags(query) {
 
  const safe = query.replace(/[\\%_]/g, '\\$&')

  return db
    .prepare(`
      SELECT id, name, count FROM tags
      WHERE profile_id = ? AND name LIKE ? ESCAPE '\\'
      ORDER BY count DESC, name
      LIMIT 10
    `)
    .all(getCurrentProfileId(), `${safe}%`)
}

export { 
  initDb, 
  db, 
  getProfileList, 
  getCurrentProfile, 
  getCurrentProfileId, 
  setCurrentProfile, 
  setCurrentProfileId, 
  addProfile, 
  deleteProfile, 

  addTag,
  deleteTag,
  getTagCount,
  linkTagsToFiles,

  addFileTag,
  getTagList,
  getFileDetails,
  getFilesByTag,

  
}