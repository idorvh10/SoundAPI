import { useState } from 'react'
import './SearchContainer.css'
import './animations.css'

function SearchContainer({
  onSearch,
  searchResults,
  isLoading,
  onTrackSelect,
  onNextPage,
  onPreviousPage,
  hasNextPage,
  hasPreviousPage,
  currentPage,
  viewMode,
  onViewModeChange
}) {
  const [searchInput, setSearchInput] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (searchInput.trim()) {
      onSearch(searchInput.trim(), 0)
    }
  }

  const handleInputChange = (e) => {
    setSearchInput(e.target.value)
  }

  const handleTrackClick = (e, track) => {
    const clickedElement = e.currentTarget
    const rect = clickedElement.getBoundingClientRect()
    
    const flyingItem = document.createElement('div')
    flyingItem.className = 'flying-item'
    flyingItem.style.width = `${rect.width}px`
    flyingItem.style.height = `${rect.height}px`
    flyingItem.style.left = `${rect.left}px`
    flyingItem.style.top = `${rect.top}px`
    
    const imageElement = clickedElement.querySelector('img')
    if (imageElement) {
      const clonedImage = imageElement.cloneNode(true)
      clonedImage.style.width = '100%'
      clonedImage.style.height = '100%'
      clonedImage.style.objectFit = 'cover'
      flyingItem.appendChild(clonedImage)
    }
    
    document.body.appendChild(flyingItem)
    
    const imageWrapper = document.querySelector('.track-image-wrapper') || document.querySelector('.placeholder-image')
    const targetRect = imageWrapper ? imageWrapper.getBoundingClientRect() : document.querySelector('.image-container').getBoundingClientRect()
    
    onTrackSelect(track)
    
    requestAnimationFrame(() => {
      flyingItem.style.left = `${targetRect.left}px`
      flyingItem.style.top = `${targetRect.top}px`
      flyingItem.style.width = `${targetRect.width}px`
      flyingItem.style.height = `${targetRect.height}px`
      flyingItem.classList.add('animate')
    })
    
    setTimeout(() => {
      flyingItem.remove()
    }, 400)
  }

  const formatDuration = (seconds) => {
    if (!seconds) return 'N/A'
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  return (
    <div className="search-container">
      <h2>🔍 Search Tracks</h2>
      
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-group">
          <input
            type="text"
            value={searchInput}
            onChange={handleInputChange}
            placeholder="Search for tracks, artists, or genres..."
            className="search-input"
            disabled={isLoading}
          />
          <button 
            type="submit" 
            className="search-button"
            disabled={isLoading || !searchInput.trim()}
          >
            {isLoading ? '🔄' : '🔍'}
          </button>
        </div>
      </form>

      <div className="view-controls">
        <button
          className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => onViewModeChange('list')}
          title="List View"
        >
          📋 List
        </button>
        <button
          className={`view-button ${viewMode === 'tile' ? 'active' : ''}`}
          onClick={() => onViewModeChange('tile')}
          title="Tile View"
        >
          🔲 Tile
        </button>
      </div>

      {isLoading && (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Searching for tracks...</p>
        </div>
      )}

      {!isLoading && searchResults.length > 0 && (
        <div className="search-results">
          <h3>Search Results (Page {currentPage + 1})</h3>
          
          <div className={`results-grid ${viewMode}`}>
            {searchResults.map((track) => (
              <div
                key={track.key}
                data-track-key={track.key}
                className="track-item"
                onClick={(e) => handleTrackClick(e, track)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleTrackClick(e, track)
                  }
                }}
              >
                {viewMode === 'tile' && (
                  <div className="track-image">
                    <img
                      src={track.pictures?.large || track.pictures?.medium || '/placeholder-image.svg'}
                      alt={track.name}
                      onError={(e) => {
                        e.target.src = '/placeholder-image.svg'
                      }}
                    />
                  </div>
                )}
                
                <div className="track-info">
                  <h4 className="track-name" title={track.name}>
                    {track.name}
                  </h4>
                  <p className="track-user" title={track.user?.name}>
                    by {track.user?.name || 'Unknown Artist'}
                  </p>
                  
                  {viewMode === 'list' && (
                    <div className="track-details">
                      <span className="track-duration">
                        ⏱️ {formatDuration(track.audio_length)}
                      </span>
                      <span className="track-plays">
                        👥 {track.play_count?.toLocaleString() || 0} plays
                      </span>
                      <span className="track-favorites">
                        ❤️ {track.favorite_count?.toLocaleString() || 0} favorites
                      </span>
                    </div>
                  )}
                </div>
                
                {viewMode === 'list' && track.pictures?.medium && (
                  <div className="track-thumbnail">
                    <img
                      src={track.pictures.medium}
                      alt={track.name}
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Results Message */}
      {!isLoading && searchResults.length === 0 && searchInput && (
        <div className="no-results">
          <p>No tracks found for "{searchInput}". Try a different search term.</p>
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && searchResults.length > 0 && (
        <div className="pagination-controls">
          <button
            onClick={onPreviousPage}
            disabled={!hasPreviousPage}
            className="pagination-button"
            title="Previous Page"
          >
            ⬅️ Previous
          </button>
          
          <span className="page-info">
            Page {currentPage + 1}
          </span>
          
          <button
            onClick={onNextPage}
            disabled={!hasNextPage}
            className="pagination-button"
            title="Next Page"
          >
            Next ➡️
          </button>
        </div>
      )}
    </div>
  )
}

export default SearchContainer
