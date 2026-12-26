import './Searchbar.css'
import React, { useState, useEffect } from 'react'

const formatCount = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : n)

const Searchbar = ({ onSelect }) => {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const query = search.trim()
    if (!query) {
      setResults([])
      return
    }

    let outdated = false

    window.electron.db('search-tags', query)
      .then(tags => { if (!outdated) setResults(tags) })
      .catch(error => console.error('Tag search failed:', error))

    return () => { outdated = true }
  }, [search])

  const handleSelect = async (tag) => {
      setSearch(tag.name)
      setIsOpen(false)

      const files = await window.electron.db('get-files-by-tag', tag.id)
      onSelect(files)
    }

  return (
    <div className="search-bar">
      <div className="search-widget">
        <input
          type="text"
          className="search-input"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setIsOpen(true) }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
        />
        <button className="search-button">🔍</button>
      </div>

      {isOpen && results.length > 0 && (
        <div className="search-dropdown">
          {results.map(tag => (
            <div
              key={tag.id}
              className="tag-result"
              onMouseDown={(e) => e.preventDefault()} 
              onClick={() => handleSelect(tag)}
            >
              <span className="tag-name">{tag.name.replaceAll('_', ' ')}</span>
              <span className="tag-result-count">{formatCount(tag.count)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Searchbar