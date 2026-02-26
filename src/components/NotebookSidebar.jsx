import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotebooks } from '../utils/NotebookContext.jsx'
import { useAuth } from '../utils/AuthContext.jsx'

export default function NotebookSidebar() {
    const {
        notebooks,
        activeNotebook,
        setActiveNotebook,
        addNotebook,
    } = useNotebooks()

    const [isAdding, setIsAdding] = useState(false)
    const [newName, setNewName] = useState('')
    const { user } = useAuth()
    const navigate = useNavigate()

    const handleAdd = async () => {
        if (newName.trim()) {
            const nb = await addNotebook(newName.trim())
            if (nb) setActiveNotebook(nb)
            setNewName('')
            setIsAdding(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleAdd()
        if (e.key === 'Escape') { setIsAdding(false); setNewName('') }
    }

    return (
        <div className="notebook-panel">
            {/* Header */}
            <div className="notebook-panel-header">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <rect x="2" y="2" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
                    <line x1="5.5" y1="2" x2="5.5" y2="14" stroke="currentColor" strokeWidth="1.3" />
                </svg>
                <span className="notebook-panel-title">Notebooks</span>
            </div>

            {/* List */}
            <div className="notebook-panel-list">
                {notebooks.map(nb => (
                    <div
                        key={nb.id}
                        className={`notebook-item ${activeNotebook?.id === nb.id ? 'active' : ''}`}
                        onClick={() => setActiveNotebook(
                            activeNotebook?.id === nb.id ? null : nb
                        )}
                    >
                        <span className="notebook-item-icon">{nb.icon}</span>
                        <span className="notebook-item-name">{nb.name}</span>
                    </div>
                ))}
            </div>

            {/* Add new */}
            {isAdding ? (
                <div className="notebook-add-form">
                    <input
                        autoFocus
                        type="text"
                        placeholder="Subject name..."
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="notebook-add-input"
                    />
                    <button className="notebook-add-confirm" onClick={handleAdd}>✓</button>
                </div>
            ) : (
                <button className="notebook-add-btn" onClick={() => {
                    if (!user) { navigate('/signin'); return }
                    setIsAdding(true)
                }}>
                    + New Subject
                </button>
            )}
        </div>
    )
}
