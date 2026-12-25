import { useEffect, useState } from 'react'
import './taglist.css'

const TagList = ({ onSelect }) => {
  const [tags, setTags] = useState([])

  useEffect(() => {
    const loadTags = async () => {
      setTags(await window.electron.db('get-tags'))
    }

    loadTags()
    window.addEventListener('tags-changed', loadTags)
    return () => window.removeEventListener('tags-changed', loadTags)
  }, [])

  const handleTagClick = async (tagId) => {
  const files = await window.electron.db('get-files-by-tag', tagId)
  console.log('files for tag', tagId, files)
  onSelect(files)
}

    

  return (
    <div className="tag-list">
      <h3>Tags</h3>
      {tags.length === 0 && <p>No tags yet</p>}
      <ul>
        {tags.map(tag => (
          <li key={tag.id} onClick={() => handleTagClick(tag.id)}>
            <span>{tag.name}</span>
            <span className="tag-count">{tag.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )




}

  

export default TagList