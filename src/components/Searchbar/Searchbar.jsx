import './Searchbar.css'
import React, { useState, useEffect } from 'react'

const formatCount = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : n)

const Searchbar = ({ onSelect }) => {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const currentWord = search.split(/\s+/).pop()
  const showDropdown = isOpen && currentWord && results.length > 0

  useEffect(() => {
    setActiveIndex(0)

    if (!currentWord) {
      setResults([])
      return
    }

    let outdated = false

    window.electron.db('search-tags', currentWord)
      .then(tags => {
        if (outdated) return
        setResults(tags)
        setActiveIndex(0)
      })
      .catch(error => console.error('Tag search failed:', error))

    return () => { outdated = true }
  }, [currentWord])

  useEffect(() => {
    const channel = new BroadcastChannel('add-search-tag')

    channel.onmessage = (event) => {
      setSearch(previous => {
        const existing = previous.trim()
        return existing ? `${existing} ${event.data} ` : `${event.data} `
      })
    }

    return () => channel.close()
  }, [])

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

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSearch()
      return
    }

    if (!showDropdown) return 

    if (e.key === 'ArrowDown') {
      e.preventDefault() 
      setActiveIndex((activeIndex + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((activeIndex - 1 + results.length) % results.length)
    } else if (e.key === 'Tab' && !e.shiftKey && results[activeIndex]) {
      e.preventDefault() 
      handlePick(results[activeIndex].name)
    }
  }

  return (
    <div className="search-bar">
      <div className="search-widget">
        <input
          type="text"
          className="search-input"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setIsOpen(true) }}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsOpen(true)}
          onBlur={() => setIsOpen(false)}
          spellCheck="false"
        />
        <button className="search-button" onClick={handleSearch}>search</button>
      </div>

      {showDropdown && (
        <div className="search-dropdown">
          {results.map((tag, index) => (
            <div
              key={tag.id}
              className={index === activeIndex ? 'tag-result active' : 'tag-result'}
              onMouseEnter={() => setActiveIndex(index)}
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