import './ViewMedia.css'

const ViewMedia = ({ files }) => {
  return (
    <div className="media-grid">
      {files.map(file => (
        <img key={file.id} src={`thumb://local/${file.thumbnailName}`} alt="" />
      ))}
    </div>
  )
}

export default ViewMedia