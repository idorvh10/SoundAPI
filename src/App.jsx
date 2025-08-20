import { useState, useEffect } from 'react'
import SearchContainer from './components/SearchContainer'
import ImageContainer from './components/ImageContainer'
import RecentSearches from './components/RecentSearches'
import './App.css'

function App() {
  const [searchResults, setSearchResults] = useState([])
  const [currentPage, setCurrentPage] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [recentSearches, setRecentSearches] = useState([])
  const [selectedTrack, setSelectedTrack] = useState(null)
  const [viewMode, setViewMode] = useState('list')
  const [hasMoreResults, setHasMoreResults] = useState(false)

  useEffect(() => {
    const savedSearches = localStorage.getItem('recentSearches')
    const savedViewMode = localStorage.getItem('viewMode')
    
    if (savedSearches) {
      setRecentSearches(JSON.parse(savedSearches))
    }
    
    if (savedViewMode) {
      setViewMode(savedViewMode)
    }
  }, [])

  const performSearch = async (query, page = 0) => {
    if (!query.trim()) return

    setIsLoading(true)
    
    try {
      const offset = page * 6
      const response = await fetch(
        `https://api.mixcloud.com/search/?q=${encodeURIComponent(query)}&type=cloudcast&limit=6&offset=${offset}`
      )
      
      if (!response.ok) {
        throw new Error('Search failed')
      }
      
      const data = await response.json()
      
      if (page === 0) {
        setSearchResults(data.data || [])
        setCurrentPage(0)
        
        const updatedSearches = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5)
        setRecentSearches(updatedSearches)
        localStorage.setItem('recentSearches', JSON.stringify(updatedSearches))
      } else {
        setSearchResults(data.data || [])
        setCurrentPage(page)
      }
      
      setHasMoreResults(data.paging && data.paging.next)
      setSearchQuery(query)
      
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
      setHasMoreResults(false)
    } finally {
      setIsLoading(false)
    }
  }

  const handleTrackSelect = (track) => {
    const trackElement = document.querySelector(`[data-track-key="${track.key}"]`)
    if (trackElement) {
      trackElement.classList.add('flying')
      setTimeout(() => {
        setSelectedTrack(track)
        trackElement.classList.remove('flying')
      }, 200)
    } else {
      setSelectedTrack(track)
    }
  }

  const handleNextPage = () => {
    if (hasMoreResults && searchQuery) {
      performSearch(searchQuery, currentPage + 1)
    }
  }

  const handlePreviousPage = () => {
    if (currentPage > 0 && searchQuery) {
      performSearch(searchQuery, currentPage - 1)
    }
  }

  const handleViewModeChange = (mode) => {
    setViewMode(mode)
    localStorage.setItem('viewMode', mode)
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎵 Sound API Explorer</h1>
        <p>Discover and play amazing tracks from Mixcloud</p>
      </header>

      <main className="app-main">
        <div className="app-layout">
          {/* Left Column: Search and Recent Searches */}
          <div className="left-column">
            <SearchContainer
              onSearch={performSearch}
              searchResults={searchResults}
              isLoading={isLoading}
              onTrackSelect={handleTrackSelect}
              onNextPage={handleNextPage}
              onPreviousPage={handlePreviousPage}
              hasNextPage={hasMoreResults}
              hasPreviousPage={currentPage > 0}
              currentPage={currentPage}
              viewMode={viewMode}
              onViewModeChange={handleViewModeChange}
            />
            
            <RecentSearches
              searches={recentSearches}
              onSearchSelect={performSearch}
            />
          </div>

          {/* Right Column: Image Container */}
          <div className="right-column">
            <ImageContainer
              selectedTrack={selectedTrack}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
