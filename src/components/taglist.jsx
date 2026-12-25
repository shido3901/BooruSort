import { useEffect, useState } from 'react'
import './taglist.css'

const TagList = () => {
  const [tags, setTags] = useState([])

  useEffect(() => {
    const loadTags = async () => {
      setTags(await window.electron.db('get-tags'))
    }

    loadTags()
    window.addEventListener('tags-changed', loadTags)
    return () => window.removeEventListener('tags-changed', loadTags)
  }, [])

  return (
    <div className="tag-list">
      <h3>Tags</h3>
      {tags.length === 0 && <p>No tags yet</p>}
      <ul>
        {tags.map(tag => (
          <li key={tag.id}>
            <span>{tag.name}</span>
            <span className="tag-count">{tag.count}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default TagList