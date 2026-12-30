import './ViewMedia.css'

const ViewMedia = ({ files }) => (
  <div className="media-grid">
    {files.map(file => (
      <img
        key={file.id}
        src={`thumb://local/${file.thumbnailName}`}
        onClick={() => window.electron.db('open-viewer', file.id)}   // changed
        loading="lazy"
        alt=""
        draggable
        onDragStart={(e) => { e.preventDefault(); window.electron.startDrag(file.id) }}
      />
    ))}
  </div>
)

export default ViewMedia