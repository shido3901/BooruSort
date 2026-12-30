import { useEffect, useRef, useState } from 'react'
import './MediaViewer.css'

const sendToSearchbar = (tagName) => {
  const channel = new BroadcastChannel('add-search-tag')
  channel.postMessage(tagName)
  channel.close()
}

const MediaViewer = ({ fileId }) => {
  const [file, setFile] = useState(null)
  const [isFullSize, setIsFullSize] = useState(false)
  const [isTooBig, setIsTooBig] = useState(false)
  const imgRef = useRef(null)

 
  const checkSize = () => {
    const img = imgRef.current
    if (!img) return
    const box = img.parentElement
    setIsTooBig(img.naturalWidth > box.clientWidth || img.naturalHeight > box.clientHeight)
  }

  useEffect(() => {
    window.electron.db('get-file-details', fileId).then(setFile)
  }, [fileId])

  useEffect(() => {
    window.addEventListener('resize', checkSize)
    return () => window.removeEventListener('resize', checkSize)
  }, [])

  useEffect(() => {
    if (file) document.title = `BooruSort - ${file.path.split('/').pop()}`
  }, [file])

  if (!file) return <div className="viewer">Loading...</div>

  return (
    <div className="viewer">
      <aside className="viewer-tags">
        <h3>Tags</h3>
        {file.tags.map(tag => (
          <div key={tag.id} className="viewer-tag" onClick={() => sendToSearchbar(tag.name)}>
            {tag.name}
          </div>
        ))}
      </aside>

      <main className="viewer-main">
        <div className="viewer-bar">
          {isTooBig && (
            <button onClick={() => setIsFullSize(!isFullSize)}>
              {isFullSize ? 'fit to window' : 'view full resolution'}
            </button>
          )}
        </div>

        <div className={isFullSize ? 'viewer-image full' : 'viewer-image'}>
          <img
            ref={imgRef}
            src={`media://local/${file.id}`}
            alt=""
            onLoad={checkSize}
            draggable
            onDragStart={(e) => { e.preventDefault(); window.electron.startDrag(file.id) }}
          />
        </div>
      </main>
    </div>
  )
}

export default MediaViewer