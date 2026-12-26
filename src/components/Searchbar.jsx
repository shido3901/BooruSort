import './Searchbar.css'
import React, { useState, useEffect } from 'react'

const formatCount = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : n)

const Searchbar = ({ onSelect }) => {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // text after the last space, e.g. "cat bla" -> "bla"
  const currentWord = search.split(/\s+/).pop()

  useEffect(() => {
    if (!currentWord) {
      setResults([])
      return
    }

    let outdated = false

    window.electron.db('search-tags', currentWord)
      .then(tags => { if (!outdated) setResults(tags) })
      .catch(error => console.error('Tag search failed:', error))

    return () => { outdated = true }
  }, [currentWord])

  // swap the half-typed word for the chosen tag, keeping earlier ones
  const handlePick = (tagName) => {
    setSearch(search.replace(/\S*$/, () => `${tagName} `))
    setIsOpen(false)
  }

  const handleSearch = async () => {
  const tags = search.split(/\s+/).filter(Boolean)
  window.electron.consoleLog(`[${tags.join(', ')}]`)
  setIsOpen(false)

  if (tags.length === 0) return

  const files = await window.electron.db('get-files-by-tags', tags)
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
          onKeyDown={(e) => { if (e.key === 'Enter') handleSearch() }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          spellCheck="false"
        />
        <button className="search-button" onClick={handleSearch}>🔍</button>
      </div>

      {isOpen && results.length > 0 && (
        <div className="search-dropdown">
          {results.map(tag => (
            <div
              key={tag.id}
              className="tag-result"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handlePick(tag.name)}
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