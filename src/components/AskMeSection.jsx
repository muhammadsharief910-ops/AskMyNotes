import { useState } from 'react'

export default function AskMeSection({ uploadedFiles }) {
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedFiles, setSelectedFiles] = useState([])
    const [difficulty, setDifficulty] = useState('moderate')

    const filteredFiles = uploadedFiles.filter(entry => {
        if (searchQuery) {
            return entry.name.toLowerCase().includes(searchQuery.toLowerCase())
        }
        return true
    })

    const toggleFileSelection = (entry) => {
        setSelectedFiles(prev => {
            const exists = prev.find(f => f.id === entry.id)
            if (exists) {
                return prev.filter(f => f.id !== entry.id)
            }
            return [...prev, entry]
        })
    }

    const isSelected = (entry) => selectedFiles.some(f => f.id === entry.id)

    const removeSelected = (entry) => {
        setSelectedFiles(prev => prev.filter(f => f.id !== entry.id))
    }

    const handleAskMe = () => {
        if (selectedFiles.length === 0) return
        // Future: trigger AI question generation
        alert(`Generating ${difficulty} questions from ${selectedFiles.length} file(s)...`)
    }

    return (
        <section className="askme-section" id="askme">
            <h2 className="section-label">ASK ME</h2>

            <div className="askme-grid">
                {/* LEFT PANEL: Library Browser */}
                <div className="askme-library-panel">
                    {/* Search bar */}
                    <div className="askme-search">
                        <svg className="askme-search-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                            <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                            <line x1="12" y1="12" x2="16" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search your library..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="askme-search-input"
                        />
                    </div>

                    {/* File type tags */}
                    <div className="askme-file-tags">
                        <span className="askme-tag">
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <rect x="1" y="1" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1" />
                                <rect x="7" y="1" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1" />
                                <rect x="1" y="7" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1" />
                                <rect x="7" y="7" width="4" height="4" rx="1" stroke="currentColor" strokeWidth="1" />
                            </svg>
                            All
                        </span>
                        <span className="askme-tag">PDFs</span>
                        <span className="askme-tag">Images</span>
                        <span className="askme-tag-count">{uploadedFiles.length} files</span>
                    </div>

                    {/* Files grid */}
                    <div className="askme-files-grid">
                        {filteredFiles.length > 0 ? (
                            filteredFiles.map(entry => (
                                <div
                                    key={entry.id}
                                    className={`askme-file-card ${isSelected(entry) ? 'selected' : ''}`}
                                    onClick={() => toggleFileSelection(entry)}
                                >
                                    {entry.thumbnail ? (
                                        <div className="askme-file-thumb">
                                            <img src={entry.thumbnail} alt={entry.name} />
                                        </div>
                                    ) : (
                                        <div className="askme-file-thumb placeholder">
                                            <svg width="24" height="28" viewBox="0 0 28 32" fill="none">
                                                <path d="M2 4C2 2.89543 2.89543 2 4 2H18L26 10V28C26 29.1046 25.1046 30 24 30H4C2.89543 30 2 29.1046 2 28V4Z" fill="#C75050" opacity="0.15" stroke="#C75050" strokeWidth="1.5" />
                                                <path d="M18 2V10H26" stroke="#C75050" strokeWidth="1.5" />
                                            </svg>
                                        </div>
                                    )}
                                    <span className="askme-file-name">{entry.name.length > 14 ? entry.name.slice(0, 11) + '...' : entry.name}</span>
                                    <span className="askme-file-size">{entry.size}</span>
                                    {isSelected(entry) && (
                                        <div className="askme-file-check">
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <circle cx="8" cy="8" r="7" fill="#C75050" />
                                                <polyline points="5,8 7,10 11,6" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                            ))
                        ) : (
                            <div className="askme-empty">
                                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" opacity="0.3">
                                    <rect x="5" y="5" width="30" height="30" rx="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
                                    <line x1="15" y1="20" x2="25" y2="20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                <p>Upload files in your Library first</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT PANEL: Selection & Settings */}
                <div className="askme-config-panel">
                    {/* Selected files display (chat box) */}
                    <div className="askme-selected-box">
                        <span className="askme-selected-label">Selected Notes</span>
                        <div className="askme-selected-area">
                            {selectedFiles.length > 0 ? (
                                selectedFiles.map(entry => (
                                    <div key={entry.id} className="askme-selected-chip">
                                        {entry.thumbnail ? (
                                            <img src={entry.thumbnail} alt={entry.name} className="chip-thumb" />
                                        ) : (
                                            <div className="chip-icon">
                                                <svg width="14" height="16" viewBox="0 0 28 32" fill="none">
                                                    <path d="M2 4C2 2.89543 2.89543 2 4 2H18L26 10V28C26 29.1046 25.1046 30 24 30H4C2.89543 30 2 29.1046 2 28V4Z" fill="#C75050" opacity="0.2" stroke="#C75050" strokeWidth="1.5" />
                                                </svg>
                                            </div>
                                        )}
                                        <span className="chip-name">{entry.name.length > 20 ? entry.name.slice(0, 17) + '...' : entry.name}</span>
                                        <button className="chip-remove" onClick={(e) => { e.stopPropagation(); removeSelected(entry) }}>
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                <line x1="3" y1="3" x2="9" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                                <line x1="9" y1="3" x2="3" y2="9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                            </svg>
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="askme-selected-empty">
                                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" opacity="0.25">
                                        <path d="M8 12L16 4L24 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        <line x1="16" y1="4" x2="16" y2="24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                        <path d="M6 20V26H26V20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <p>Select files from your library</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Difficulty Filters */}
                    <div className="askme-difficulty">
                        <span className="askme-difficulty-label">Difficulty</span>
                        <div className="askme-difficulty-btns">
                            <button
                                className={`diff-btn easy ${difficulty === 'easy' ? 'active' : ''}`}
                                onClick={() => setDifficulty('easy')}
                            >
                                Easy
                            </button>
                            <button
                                className={`diff-btn moderate ${difficulty === 'moderate' ? 'active' : ''}`}
                                onClick={() => setDifficulty('moderate')}
                            >
                                Moderate
                            </button>
                            <button
                                className={`diff-btn hard ${difficulty === 'hard' ? 'active' : ''}`}
                                onClick={() => setDifficulty('hard')}
                            >
                                Hard
                            </button>
                        </div>
                    </div>

                    {/* Ask Me Button */}
                    <button
                        className={`askme-submit-btn ${selectedFiles.length === 0 ? 'disabled' : ''}`}
                        onClick={handleAskMe}
                        disabled={selectedFiles.length === 0}
                    >
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5" />
                            <text x="10" y="14" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700">?</text>
                        </svg>
                        Ask Me
                    </button>
                </div>
            </div>
        </section>
    )
}
