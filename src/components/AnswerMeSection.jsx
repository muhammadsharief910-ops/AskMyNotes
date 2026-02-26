import { useState, useEffect, useRef, useCallback } from 'react'
import { useFiles } from '../utils/FileContext.jsx'
import { useAuth } from '../utils/AuthContext.jsx'
import { supabase } from '../config/supabase.js'
import MindMapCanvas from './MindMapCanvas.jsx'
import '../chat.css'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl

export default function AnswerMeSection() {
    const { uploadedFiles } = useFiles()
    const { user } = useAuth()
    const chatEndRef = useRef(null)
    const inputRef = useRef(null)

    // File selection
    const [selectedFiles, setSelectedFiles] = useState([])

    // Chat state
    const [query, setQuery] = useState('')
    const [style, setStyle] = useState('summarize')
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')



    // Sidebar collapsed
    const [sidebarOpen, setSidebarOpen] = useState(true)

    // Mind map state
    const [mindmapData, setMindmapData] = useState(null)
    const [mindmapOpen, setMindmapOpen] = useState(false)
    const [mindmapWidth, setMindmapWidth] = useState(420)
    const resizing = useRef(false)

    // Load chat history
    useEffect(() => {
        if (!user) return
        const loadHistory = async () => {
            const { data, error: fetchErr } = await supabase
                .from('chat_history')
                .select('*')
                .eq('user_id', user.id)
                .order('created_at', { ascending: true })
                .limit(50)
            if (!fetchErr && data) {
                const msgs = []
                data.forEach(row => {
                    msgs.push({
                        role: 'user',
                        content: row.question,
                        style: row.style,
                        time: new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    })
                    // Try to recover structured data from stored answer
                    let mindmap = null
                    let displayContent = row.answer
                    let source_references = []
                    let confidence_percent = null
                    if (row.style === 'mindmap') {
                        try {
                            const parsed = JSON.parse(row.answer)
                            if (parsed && parsed.mindmap) {
                                mindmap = parsed.mindmap
                                displayContent = parsed.text || `Mind map: "${mindmap.label}"`
                            }
                        } catch { /* not JSON, use as-is */ }
                    } else {
                        try {
                            const parsed = JSON.parse(row.answer)
                            if (parsed && parsed.text) {
                                displayContent = parsed.text
                                source_references = parsed.source_references || []
                                confidence_percent = parsed.confidence_percent ?? null
                            }
                        } catch { /* plain text, use as-is */ }
                    }
                    msgs.push({
                        role: 'assistant',
                        content: displayContent,
                        style: row.style,
                        mindmap,
                        source_references,
                        confidence_percent,
                        time: new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    })
                })
                setMessages(msgs)
            }
        }
        loadHistory()
    }, [user])

    // Auto scroll to bottom
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages, loading])

    const toggleFile = (entry) => {
        setSelectedFiles(prev => {
            const exists = prev.find(f => f.id === entry.id)
            if (exists) return prev.filter(f => f.id !== entry.id)
            return [...prev, entry]
        })
    }
    const isSelected = (entry) => selectedFiles.some(f => f.id === entry.id)

    const styles = [
        { id: 'summarize', label: 'Summarize', emoji: '📋' },
        { id: 'explain', label: 'Explain', emoji: '📖' },
        { id: 'mindmap', label: 'Mind Map', emoji: '🧠' },
    ]



    const extractTextFromStorage = async (storagePath) => {
        try {
            const { data: blob, error } = await supabase.storage
                .from('user-files')
                .download(storagePath)
            if (error) return ''
            const arrayBuffer = await blob.arrayBuffer()
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
            const textParts = []
            for (let i = 1; i <= pdf.numPages; i++) {
                const page = await pdf.getPage(i)
                const content = await page.getTextContent()
                const pageText = content.items.map(item => item.str).join(' ')
                if (pageText.trim()) textParts.push(pageText)
            }
            return textParts.join('\n\n')
        } catch {
            return ''
        }
    }

    const handleSubmit = async () => {
        if (!query.trim() || loading) return
        const filesToUse = selectedFiles.length > 0 ? selectedFiles : uploadedFiles
        const currentQuery = query.trim()
        const currentStyle = style

        const userMsg = {
            role: 'user',
            content: currentQuery,
            style: currentStyle,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
        setMessages(prev => [...prev, userMsg])
        setQuery('')
        setLoading(true)
        setError('')
        window.speechSynthesis.cancel()

        try {
            const textParts = []
            for (const f of filesToUse) {
                if (f.text) {
                    textParts.push(f.text)
                } else if (f.storagePath) {
                    const extracted = await extractTextFromStorage(f.storagePath)
                    if (extracted) {
                        textParts.push(extracted)
                        if (f.id) {
                            await supabase.from('files').update({ extracted_text: extracted }).eq('id', f.id)
                        }
                    }
                }
            }

            const sources = textParts.filter(Boolean).join('\n\n---\n\n')
            if (!sources) {
                setError('Could not extract text from selected files.')
                setLoading(false)
                return
            }

            const res = await fetch('/api/ask', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sources, question: currentQuery, style: currentStyle })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Request failed')

            const assistantMsg = {
                role: 'assistant',
                content: data.answer,
                style: currentStyle,
                mindmap: data.mindmap || null,
                source_references: data.source_references || [],
                confidence_percent: data.confidence_percent ?? null,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }
            setMessages(prev => [...prev, assistantMsg])

            // If mindmap was returned, show the panel
            if (data.mindmap) {
                setMindmapData(data.mindmap)
                setMindmapOpen(true)
            }



            if (user) {
                // Serialize structured answer data for persistence
                let storedAnswer
                if (currentStyle === 'mindmap' && data.mindmap) {
                    storedAnswer = JSON.stringify({ text: data.answer, mindmap: data.mindmap })
                } else {
                    storedAnswer = JSON.stringify({
                        text: data.answer,
                        source_references: data.source_references || [],
                        confidence_percent: data.confidence_percent ?? null
                    })
                }
                await supabase
                    .from('chat_history')
                    .insert({ user_id: user.id, question: currentQuery, answer: storedAnswer, style: currentStyle })
            }
        } catch (err) {
            setError(err.message || 'Failed to get answer. Try again.')
        } finally {
            setLoading(false)
            inputRef.current?.focus()
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSubmit()
        }
    }

    const clearChat = async () => {
        setMessages([])
        setMindmapData(null)
        setMindmapOpen(false)
        if (user) {
            await supabase.from('chat_history').delete().eq('user_id', user.id)
        }
    }

    const styleLabel = (s) => {
        if (s === 'summarize') return '📋 Summary'
        if (s === 'explain') return '📖 Explanation'
        return '🧠 Mind Map'
    }

    // Show a mindmap from a message
    const showMindmap = (mmData) => {
        setMindmapData(mmData)
        setMindmapOpen(true)
    }

    // Resizable right panel drag
    const handleResizeStart = useCallback((e) => {
        e.preventDefault()
        resizing.current = true
        const startX = e.clientX
        const startW = mindmapWidth

        const onMove = (me) => {
            if (!resizing.current) return
            const diff = startX - me.clientX
            const newW = Math.max(280, Math.min(700, startW + diff))
            setMindmapWidth(newW)
        }

        const onUp = () => {
            resizing.current = false
            document.removeEventListener('mousemove', onMove)
            document.removeEventListener('mouseup', onUp)
        }

        document.addEventListener('mousemove', onMove)
        document.addEventListener('mouseup', onUp)
    }, [mindmapWidth])

    return (
        <div className="chat-layout">
            {/* ====== LEFT SIDEBAR: Sources ====== */}
            <div className={`chat-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
                <div className="chat-sidebar-header">
                    <h3>📂 Sources</h3>
                    <button className="chat-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? '◀' : '▶'}
                    </button>
                </div>

                {sidebarOpen && (
                    <div className="chat-sidebar-body">
                        <p className="chat-sidebar-hint">
                            Select notes to chat with. If none selected, all files are used.
                        </p>
                        <div className="chat-source-list">
                            {uploadedFiles.length > 0 ? (
                                uploadedFiles.map(entry => (
                                    <button
                                        key={entry.id}
                                        className={`chat-source-item ${isSelected(entry) ? 'active' : ''}`}
                                        onClick={() => toggleFile(entry)}
                                    >
                                        <span className="chat-source-icon">
                                            {entry.fileType === 'pdf' ? '📄' : '🖼️'}
                                        </span>
                                        <span className="chat-source-name">
                                            {entry.name.length > 22 ? entry.name.slice(0, 20) + '...' : entry.name}
                                        </span>
                                        {isSelected(entry) && <span className="chat-source-check">✓</span>}
                                    </button>
                                ))
                            ) : (
                                <div className="chat-source-empty">
                                    No files uploaded yet.<br />Go to Library to add some.
                                </div>
                            )}
                        </div>

                        {selectedFiles.length > 0 && (
                            <div className="chat-selected-count">
                                {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ====== CENTER: Chat Area ====== */}
            <div className="chat-main">
                {/* Chat Header */}
                <div className="chat-header">
                    <button className="chat-sidebar-toggle-mobile" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        ☰
                    </button>
                    <h2>Answer Me</h2>
                    <div className="chat-header-actions">
                        {messages.length > 0 && (
                            <button className="chat-clear-btn" onClick={clearChat}>🗑️ Clear</button>
                        )}
                    </div>
                </div>

                {/* Chat Messages */}
                <div className="chat-messages">
                    {messages.length === 0 && !loading && (
                        <div className="chat-welcome">
                            <div className="chat-welcome-icon">💬</div>
                            <h3>Ask anything about your notes</h3>
                            <p>Select your source files from the sidebar, then type your question below.</p>
                            <div className="chat-welcome-suggestions">
                                <button onClick={() => { setQuery('Summarize the key concepts'); setStyle('summarize') }}>
                                    📋 Summarize key concepts
                                </button>
                                <button onClick={() => { setQuery('Explain the main topics in detail'); setStyle('explain') }}>
                                    📖 Explain main topics
                                </button>
                                <button onClick={() => { setQuery('Create a mind map of the main ideas'); setStyle('mindmap') }}>
                                    🧠 Generate mind map
                                </button>
                            </div>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div key={i} className={`chat-msg ${msg.role}`}>
                            <div className="chat-msg-avatar">
                                {msg.role === 'user' ? '👤' : '🤖'}
                            </div>
                            <div className="chat-msg-content">
                                <div className="chat-msg-header">
                                    <span className="chat-msg-name">
                                        {msg.role === 'user' ? 'You' : 'AskMyNotes'}
                                    </span>
                                    {msg.role === 'assistant' && (
                                        <span className="chat-msg-style-badge">{styleLabel(msg.style)}</span>
                                    )}
                                    <span className="chat-msg-time">{msg.time}</span>
                                </div>
                                <div className="chat-msg-body">
                                    {msg.style === 'mindmap' && msg.role === 'assistant' && msg.mindmap
                                        ? 'Mind map generated! Click "View Map" to see it.'
                                        : msg.content
                                    }
                                </div>
                                {msg.role === 'assistant' && (
                                    <>
                                        <div className="chat-msg-actions">
                                            <button
                                                className="chat-msg-action-btn"
                                                onClick={() => navigator.clipboard.writeText(msg.content)}
                                                title="Copy"
                                            >
                                                📋 Copy
                                            </button>
                                            {msg.mindmap && (
                                                <button
                                                    className="chat-msg-action-btn mindmap-view-btn"
                                                    onClick={() => showMindmap(msg.mindmap)}
                                                >
                                                    🧠 View Map
                                                </button>
                                            )}
                                        </div>
                                        {msg.confidence_percent != null && (
                                            <div className="chat-meta-row">
                                                <div className="chat-confidence">
                                                    <span className="chat-confidence-label">Confidence:</span>
                                                    <div className="chat-confidence-bar">
                                                        <div
                                                            className={`chat-confidence-fill ${msg.confidence_percent >= 80 ? 'high' : msg.confidence_percent >= 50 ? 'medium' : 'low'}`}
                                                            style={{ width: `${msg.confidence_percent}%` }}
                                                        />
                                                    </div>
                                                    <span className="chat-confidence-pct">{msg.confidence_percent}%</span>
                                                </div>
                                            </div>
                                        )}
                                        {msg.source_references && msg.source_references.length > 0 && (
                                            <div className="chat-sources-block">
                                                <div className="chat-sources-label">📌 Sources</div>
                                                {msg.source_references.map((ref, ri) => (
                                                    <div key={ri} className="chat-source-ref">
                                                        <span className="chat-source-ref-section">{ref.section}</span>
                                                        <span className="chat-source-ref-text">"{ref.relevant_text}"</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-msg assistant">
                            <div className="chat-msg-avatar">🤖</div>
                            <div className="chat-msg-content">
                                <div className="chat-msg-header">
                                    <span className="chat-msg-name">AskMyNotes</span>
                                </div>
                                <div className="chat-typing">
                                    <span></span><span></span><span></span>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="chat-error">{error}</div>
                    )}

                    <div ref={chatEndRef} />
                </div>

                {/* Input Bar */}
                <div className="chat-input-bar">
                    <div className="chat-style-row">
                        {styles.map(s => (
                            <button
                                key={s.id}
                                className={`chat-style-pill ${style === s.id ? 'active' : ''}`}
                                onClick={() => setStyle(s.id)}
                            >
                                {s.emoji} {s.label}
                            </button>
                        ))}
                    </div>

                    <div className="chat-input-row">

                        <textarea
                            ref={inputRef}
                            className="chat-input"
                            placeholder="Ask something about your notes..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            rows={1}
                            onInput={(e) => {
                                e.target.style.height = 'auto'
                                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
                            }}
                        />
                        <button
                            className={`chat-send-btn ${(!query.trim() || loading) ? 'disabled' : ''}`}
                            onClick={handleSubmit}
                            disabled={!query.trim() || loading}
                        >
                            {loading ? (
                                <span className="chat-send-spinner"></span>
                            ) : (
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <path d="M3 10L17 3L10 17L9 11L3 10Z" fill="currentColor" />
                                </svg>
                            )}
                        </button>
                    </div>

                </div>
            </div>

            {/* ====== RIGHT SIDEBAR: Mind Map Canvas ====== */}
            {mindmapOpen && mindmapData && (
                <div className="mindmap-panel" style={{ width: mindmapWidth }}>
                    <div className="mindmap-resize-handle" onMouseDown={handleResizeStart} />
                    <div className="mindmap-panel-header">
                        <h3>🧠 Mind Map</h3>
                        <button className="mindmap-close-btn" onClick={() => setMindmapOpen(false)}>✕</button>
                    </div>
                    <MindMapCanvas data={mindmapData} />
                </div>
            )}
        </div>
    )
}
