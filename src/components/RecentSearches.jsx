import './RecentSearches.css'

function RecentSearches({ searches, onSearchSelect }) {
  const handleSearchClick = (searchTerm) => {
    onSearchSelect(searchTerm, 0)
  }

  const clearSearchHistory = () => {
    localStorage.removeItem('recentSearches')
    window.location.reload()
  }

  return (
    <div className="recent-searches">
      <div className="recent-searches-header">
        <h2>📚 Recent Searches</h2>
        {searches.length > 0 && (
          <button 
            className="clear-history-button"
            onClick={clearSearchHistory}
            title="Clear search history"
          >
            🗑️ Clear
          </button>
        )}
      </div>

      {searches.length === 0 ? (
        <div className="no-history">
          <p>No recent searches yet</p>
          <small>Your search history will appear here</small>
        </div>
      ) : (
        <div className="searches-list">
          {searches.map((search, index) => (
            <div
              key={`${search}-${index}`}
              className="search-item"
              onClick={() => handleSearchClick(search)}
              role="button"
              tabIndex={0}
              onKeyPress={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  handleSearchClick(search)
                }
              }}
              title={`Search for "${search}"`}
            >
              <span className="search-icon">🔍</span>
              <span className="search-text">{search}</span>
              <span className="search-indicator">→</span>
            </div>
          ))}
        </div>
      )}

      <div className="recent-searches-footer">
        <small>💡 Click any item to search again</small>
      </div>
    </div>
  )
}

export default RecentSearches
