import { useEffect, useState } from 'react'
import './MediaViewer.css'

const MediaViewer = ({ fileId }) => {
  const [file, setFile] = useState(null)

  useEffect(() => {
    window.electron.db('get-file-details', fileId).then(setFile)
  }, [fileId])

  if (!file) return <div className="viewer">Loading...</div>

  return (
    <div className="viewer">
      <aside className="viewer-tags">
        <h3>Tags</h3>
        {file.tags.map(tag => (
          <div key={tag.id} className="viewer-tag">{tag.name}</div>
        ))}
      </aside>
      <main className="viewer-image">
        <img
            src={`media://local/${file.id}`}
            alt=""
            draggable
            onDragStart={(e) => {
            e.preventDefault()
            window.electron.startDrag(file.id)
            }}
        />
      </main>
    </div>
  )
}

export default MediaViewer