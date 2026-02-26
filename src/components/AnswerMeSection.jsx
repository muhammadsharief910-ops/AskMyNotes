import { useState } from 'react'

export default function AnswerMeSection() {
    const [query, setQuery] = useState('')
    const [style, setStyle] = useState('summarize')
    const [history, setHistory] = useState([])

    const styles = [
        {
            id: 'summarize',
            label: 'Summarize',
            desc: 'Get a quick summary',
            icon: (
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <rect x="4" y="3" width="20" height="22" rx="3" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="9" y1="9" x2="19" y2="9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="9" y1="13" x2="19" y2="13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="9" y1="17" x2="15" y2="17" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
            )
        },
        {
            id: 'explain',
            label: 'Explain in Detail',
            desc: 'Deep dive explanation',
            icon: (
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <path d="M5 4C5 2.9 5.9 2 7 2H15L23 10V24C23 25.1 22.1 26 21 26H7C5.9 26 5 25.1 5 24V4Z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M15 2V10H23" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="9" y1="15" x2="19" y2="15" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="9" y1="19" x2="19" y2="19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    <line x1="9" y1="23" x2="15" y2="23" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
            )
        },
        {
            id: 'flashcard',
            label: 'Flashcard',
            desc: 'Turn into flashcards',
            icon: (
                <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                    <rect x="2" y="6" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                    <rect x="8" y="10" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="rgba(255,255,255,0.5)" />
                    <line x1="12" y1="16" x2="22" y2="16" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    <line x1="12" y1="20" x2="18" y2="20" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            )
        }
    ]

    const handleSubmit = () => {
        if (!query.trim()) return
        const newEntry = {
            id: Date.now(),
            query: query.trim(),
            style: style,
            time: 'Just now'
        }
        setHistory(prev => [newEntry, ...prev])
        setQuery('')
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleSubmit()
    }

    return (
        <section className="answerme-section">
            {/* Title */}
            <h1 className="answerme-title">answer me</h1>

            {/* Search Bar */}
            <div className="answerme-search-wrap">
                <input
                    type="text"
                    placeholder="ask anything from your notes..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="answerme-search"
                />
                <svg className="answerme-search-icon" width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="14" y1="14" x2="18" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
            </div>

            {/* Style Picker */}
            <div className="answerme-style-section">
                <span className="answerme-style-label">CHOOSE YOUR STYLE</span>
                <h2 className="answerme-style-heading">clarity</h2>
                <div className="answerme-style-cards">
                    {styles.map(s => (
                        <div
                            key={s.id}
                            className={`answerme-style-card ${style === s.id ? 'active' : ''}`}
                            onClick={() => setStyle(s.id)}
                        >
                            <div className="answerme-card-icon">{s.icon}</div>
                            <span className="answerme-card-label">{s.label}</span>
                            <span className="answerme-card-desc">{s.desc}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Submit Button */}
            <button
                className={`answerme-submit ${!query.trim() ? 'disabled' : ''}`}
                onClick={handleSubmit}
                disabled={!query.trim()}
            >
                answer me →
            </button>

            {/* History Section */}
            {history.length > 0 && (
                <div className="answerme-history">
                    <div className="answerme-history-divider"></div>
                    <span className="answerme-history-label">YOUR RECENT QUERIES</span>
                    <h2 className="answerme-history-heading">history</h2>
                    <div className="answerme-history-grid">
                        {history.map(entry => (
                            <div key={entry.id} className="answerme-history-card">
                                <span className="history-query">"{entry.query}"</span>
                                <div className="history-meta">
                                    <span className={`history-badge ${entry.style}`}>
                                        {entry.style === 'explain' ? 'EXPLAIN' : entry.style.toUpperCase()}
                                    </span>
                                    <span className="history-time">{entry.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    )
}
