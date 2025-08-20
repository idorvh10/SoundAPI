import { useState, useEffect } from 'react'
import './ImageContainer.css'
import './animations.css'

function ImageContainer({ selectedTrack }) {
  const [isPlayerVisible, setIsPlayerVisible] = useState(false)
  
  useEffect(() => {
    if (selectedTrack) {
      setIsPlayerVisible(false)
    }
  }, [selectedTrack])

  const handleImageClick = () => {
    if (selectedTrack) {
      setIsPlayerVisible(prev => !prev)
    }
  }

  const getEmbedUrl = (key) => {
    if (!key) return ''
    const cleanKey = key.startsWith('/') ? key.slice(1) : key
    return `https://www.mixcloud.com/widget/iframe/?feed=${encodeURIComponent(`https://www.mixcloud.com/${cleanKey}`)}&hide_cover=1&light=1`
  }

  const getImageSrc = (track) => {
    return track.pictures?.extra_large || track.pictures?.large || track.pictures?.medium || '/placeholder-image.svg'
  }

  return (
    <div className="image-container">
      <h2>🎧 Selected Track</h2>
      
      {!selectedTrack ? (
        <div className="placeholder">
          <div className="placeholder-image">
            <span className="placeholder-icon">🎵</span>
          </div>
          <p>Click on a search result to see it here</p>
        </div>
      ) : (
        <div className="track-display">
          {/* Track Image */}
          <div className="track-image-wrapper">
            <img
              key={selectedTrack.key}
              onLoad={(e) => e.target.classList.add('fade-in')}
              src={getImageSrc(selectedTrack)}
              alt={selectedTrack.name}
              className="track-image"
              onClick={handleImageClick}
              title="Click to play/pause track"
            />
            
            {/* Play button overlay */}
            <div className="play-overlay" onClick={handleImageClick}>
              <button className="play-button" title={isPlayerVisible ? 'Hide Player' : 'Show Player'}>
                {isPlayerVisible ? '⏸️' : '▶️'}
              </button>
            </div>
          </div>

          {/* Track Information */}
          <div className="track-details">
            <h3 className="track-title">{selectedTrack.name}</h3>
            <p className="track-artist">by {selectedTrack.user?.name || 'Unknown Artist'}</p>
            
            <div className="track-stats">
              <span className="stat">
                ⏱️ {Math.floor(selectedTrack.audio_length / 60)}:{(selectedTrack.audio_length % 60).toString().padStart(2, '0')}
              </span>
              <span className="stat">
                👥 {selectedTrack.play_count?.toLocaleString() || 0} plays
              </span>
              <span className="stat">
                ❤️ {selectedTrack.favorite_count?.toLocaleString() || 0} favorites
              </span>
            </div>

            {selectedTrack.tags && selectedTrack.tags.length > 0 && (
              <div className="track-tags">
                <h4>Tags</h4>
                <div className="tags-list">
                  {selectedTrack.tags.slice(0, 5).map((tag, index) => (
                    <span key={index} className="tag">
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Embedded Player */}
          {isPlayerVisible && (
            <div className="player-container">
              <div className="player-header">
                <h4>🎵 Now Playing</h4>
                <button 
                  className="close-player"
                  onClick={() => setIsPlayerVisible(false)}
                  title="Close Player"
                >
                  ✕
                </button>
              </div>
              
              
              <iframe
                key={selectedTrack.key}
                src={getEmbedUrl(selectedTrack.key)}
                width="100%"
                height="120"
                frameBorder="0"
                allow="autoplay"
                className="mixcloud-player"
                title={`Playing: ${selectedTrack.name}`}
              />
              
              
              <div className="player-footer">
                <a 
                  href={selectedTrack.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="external-link"
                >
                  🔗 Open on Mixcloud
                </a>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ImageContainer
