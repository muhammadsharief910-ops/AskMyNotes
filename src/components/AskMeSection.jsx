import { useState, useRef, useEffect } from 'react'
import { useFiles } from '../utils/FileContext.jsx'
import { supabase } from '../config/supabase.js'
import '../chat.css'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl

export default function AskMeSection() {
    const { uploadedFiles } = useFiles()
    const [selectedFiles, setSelectedFiles] = useState([])
    const [difficulty, setDifficulty] = useState('moderate')
    const [selectedTypes, setSelectedTypes] = useState({ mcq: true, short_answer: false })
    const [typeCounts, setTypeCounts] = useState({ mcq: 5, short_answer: 5 })
    const [questions, setQuestions] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const scrollRef = useRef(null)

    // Quiz state
    const [userAnswers, setUserAnswers] = useState({})
    const [submitted, setSubmitted] = useState(false)
    const [currentQ, setCurrentQ] = useState(0)
    const [quizStarted, setQuizStarted] = useState(false)
    const [activeQuizType, setActiveQuizType] = useState('mcq')

    // Sidebar state
    const [sidebarOpen, setSidebarOpen] = useState(true)

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [currentQ, submitted])

    const toggleFile = (entry) => {
        setSelectedFiles(prev => {
            const exists = prev.find(f => f.id === entry.id)
            if (exists) return prev.filter(f => f.id !== entry.id)
            return [...prev, entry]
        })
    }
    const isSelected = (entry) => selectedFiles.some(f => f.id === entry.id)

    // Extract text from a PDF in Supabase Storage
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

    const handleStartQuiz = async () => {
        if (selectedFiles.length === 0) return

        setLoading(true)
        setError('')
        setQuestions([])
        setUserAnswers({})
        setSubmitted(false)
        setCurrentQ(0)
        setQuizStarted(false)

        try {
            const textParts = []
            for (const f of selectedFiles) {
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

            // Make parallel requests for each selected type
            const activeTypes = Object.entries(selectedTypes).filter(([, v]) => v).map(([k]) => k)
            const requests = activeTypes.map(type =>
                fetch('/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sources, difficulty, count: typeCounts[type], quiz_type: type })
                }).then(r => r.json().then(d => ({ ok: r.ok, data: d, type })))
            )
            const results = await Promise.all(requests)
            const failed = results.find(r => !r.ok)
            if (failed) throw new Error(failed.data.error || 'Request failed')

            // Merge questions, tagging each with its type
            const allQs = []
            results.forEach(r => {
                (r.data.questions || []).forEach(q => {
                    allQs.push({ ...q, _type: r.type })
                })
            })
            setQuestions(allQs)
            setActiveQuizType(activeTypes.length === 1 ? activeTypes[0] : 'mixed')
            setQuizStarted(true)
        } catch (err) {
            setError(err.message || 'Failed to generate questions. Try again.')
        } finally {
            setLoading(false)
        }
    }

    const selectAnswer = (qIdx, option) => {
        if (submitted) return
        setUserAnswers(prev => ({ ...prev, [qIdx]: option }))
    }

    const handleSubmitQuiz = () => setSubmitted(true)

    const getScore = () => {
        let correct = 0
        questions.forEach((q, i) => {
            if (q._type === 'mcq') {
                if (userAnswers[i] === q.correct) correct++
            } else {
                // For short answer, mark as answered if user typed something
                if (userAnswers[i] && userAnswers[i].trim().length > 0) correct++
            }
        })
        return correct
    }

    const handleRetake = () => {
        setUserAnswers({})
        setSubmitted(false)
        setCurrentQ(0)
    }

    const handleNewQuiz = () => {
        setQuestions([])
        setQuizStarted(false)
        setUserAnswers({})
        setSubmitted(false)
        setCurrentQ(0)
    }

    const allAnswered = questions.length > 0 && questions.every((q, i) => {
        if (q._type === 'short_answer') return userAnswers[i] && userAnswers[i].trim().length > 0
        return userAnswers[i] !== undefined
    })
    const q = questions[currentQ]
    const score = submitted ? getScore() : 0
    const wrongCount = submitted ? questions.length - score : 0
    const percentage = submitted ? Math.round((score / questions.length) * 100) : 0

    const difficulties = [
        { key: 'easy', emoji: '🟢', label: 'Easy' },
        { key: 'moderate', emoji: '🟡', label: 'Moderate' },
        { key: 'hard', emoji: '🔴', label: 'Hard' },
    ]

    const quizTypesList = [
        { key: 'mcq', emoji: '🔘', label: 'Quiz (MCQ)' },
        { key: 'short_answer', emoji: '✍️', label: 'Short Questions' },
    ]

    const toggleType = (key) => {
        setSelectedTypes(prev => {
            const next = { ...prev, [key]: !prev[key] }
            // At least one must remain selected
            if (!Object.values(next).some(Boolean)) return prev
            return next
        })
    }

    const updateCount = (type, val) => {
        const n = Math.max(1, Math.min(10, parseInt(val) || 1))
        setTypeCounts(prev => ({ ...prev, [type]: n }))
    }

    const totalQuestions = Object.entries(selectedTypes)
        .filter(([, v]) => v)
        .reduce((sum, [k]) => sum + typeCounts[k], 0)

    return (
        <div className="chat-layout">
            {/* ====== LEFT SIDEBAR: Sources + Difficulty ====== */}
            <div className={`chat-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
                <div className="chat-sidebar-header">
                    <h3>📂 Sources</h3>
                    <button className="chat-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        {sidebarOpen ? '◀' : '▶'}
                    </button>
                </div>

                {sidebarOpen && (
                    <div className="chat-sidebar-body">
                        <p className="chat-sidebar-hint">Select notes for your quiz.</p>
                        <div className="chat-source-list">
                            {uploadedFiles.length > 0 ? (
                                uploadedFiles.map(entry => (
                                    <button
                                        key={entry.id}
                                        className={`chat-source-item ${isSelected(entry) ? 'active' : ''}`}
                                        onClick={() => toggleFile(entry)}
                                    >
                                        <span className="chat-source-icon">📄</span>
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

                        {/* Quiz Type selector (multi-select) */}
                        <div className="quiz-sidebar-section">
                            <p className="chat-sidebar-hint" style={{ marginTop: '8px' }}>Type</p>
                            <div className="quiz-difficulty-pills">
                                {quizTypesList.map(t => (
                                    <button
                                        key={t.key}
                                        className={`chat-style-pill ${selectedTypes[t.key] ? 'active' : ''}`}
                                        onClick={() => toggleType(t.key)}
                                    >
                                        {t.emoji} {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Per-type count inputs */}
                        <div className="quiz-sidebar-section">
                            <p className="chat-sidebar-hint" style={{ marginTop: '8px' }}>Questions</p>
                            {quizTypesList.filter(t => selectedTypes[t.key]).map(t => (
                                <div key={t.key} className="quiz-count-row">
                                    <label className="quiz-count-label">{t.emoji} {t.label}</label>
                                    <input
                                        type="number"
                                        className="quiz-count-input"
                                        min={1}
                                        max={10}
                                        value={typeCounts[t.key]}
                                        onChange={(e) => updateCount(t.key, e.target.value)}
                                    />
                                </div>
                            ))}
                            <p className="quiz-count-total">Total: {totalQuestions} questions</p>
                        </div>

                        {/* Difficulty selector */}
                        <div className="quiz-sidebar-section">
                            <p className="chat-sidebar-hint" style={{ marginTop: '8px' }}>Difficulty</p>
                            <div className="quiz-difficulty-pills">
                                {difficulties.map(d => (
                                    <button
                                        key={d.key}
                                        className={`chat-style-pill ${difficulty === d.key ? 'active' : ''}`}
                                        onClick={() => setDifficulty(d.key)}
                                    >
                                        {d.emoji} {d.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Start Quiz button */}
                        <button
                            className={`quiz-start-btn ${(selectedFiles.length === 0 || loading || totalQuestions === 0) ? 'disabled' : ''}`}
                            onClick={handleStartQuiz}
                            disabled={selectedFiles.length === 0 || loading || totalQuestions === 0}
                        >
                            {loading ? (
                                <><span className="chat-send-spinner"></span> Generating...</>
                            ) : (
                                <>🧠 Start Quiz ({totalQuestions})</>
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* ====== RIGHT: Quiz Area ====== */}
            <div className="chat-main">
                {/* Header */}
                <div className="chat-header">
                    <button className="chat-sidebar-toggle-mobile" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        ☰
                    </button>
                    <h2>
                        {quizStarted
                            ? `${activeQuizType === 'mcq' ? '📝 Quiz' : '✍️ Short Questions'} — ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`
                            : 'Ask Me'}
                    </h2>
                    <div className="chat-header-actions">
                        {quizStarted && (
                            <>
                                <span className="quiz-progress-badge">
                                    {Object.keys(userAnswers).length}/{questions.length} answered
                                </span>
                                <button className="chat-clear-btn" onClick={handleNewQuiz}>✕ Exit</button>
                            </>
                        )}
                    </div>
                </div>

                {/* Main Content */}
                <div className="chat-messages">
                    {error && <div className="chat-error">{error}</div>}

                    {/* Welcome / Before quiz */}
                    {!quizStarted && !loading && (
                        <div className="chat-welcome">
                            <div className="chat-welcome-icon">🧠</div>
                            <h3>Test your knowledge</h3>
                            <p>Select source files from the sidebar, choose a difficulty level, and start your quiz.</p>
                        </div>
                    )}

                    {/* Loading */}
                    {loading && (
                        <div className="chat-welcome">
                            <div className="chat-typing">
                                <span></span><span></span><span></span>
                            </div>
                            <p style={{ marginTop: '12px', color: '#8a7a6c' }}>Generating quiz questions...</p>
                        </div>
                    )}

                    {/* ============ AFTER SUBMISSION — Results ============ */}
                    {quizStarted && submitted && (
                        <>
                            {/* Score Banner */}
                            {(() => {
                                const mcqQs = questions.filter(q => q._type === 'mcq')
                                const mcqCorrect = mcqQs.filter((q, i) => userAnswers[questions.indexOf(q)] === q.correct).length
                                const shortQs = questions.filter(q => q._type === 'short_answer')
                                const hasMcq = mcqQs.length > 0
                                const hasShort = shortQs.length > 0
                                return (
                                    <div className={`quiz-score-banner ${hasMcq ? (percentage >= 80 ? 'excellent' : percentage >= 50 ? 'good' : 'needs-work') : 'good'}`}>
                                        <div className="quiz-score-circle">
                                            <span className="quiz-score-num">{questions.length}</span>
                                            <span className="quiz-score-den"> Qs</span>
                                        </div>
                                        <div className="quiz-score-text">
                                            {hasMcq && <span>🔘 MCQ: {mcqCorrect}/{mcqQs.length} correct</span>}
                                            {hasShort && <span>✍️ Short: {shortQs.length} to review</span>}
                                        </div>
                                        <button className="quiz-retake-btn" onClick={handleRetake}>🔄 Retake</button>
                                        <button className="quiz-new-btn" onClick={handleNewQuiz}>📝 New Quiz</button>
                                    </div>
                                )
                            })()}

                            {/* All Questions + Answers */}
                            <div className="quiz-results-list">
                                {questions.map((q, i) => {
                                    if (q._type === 'mcq') {
                                        const isCorrect = userAnswers[i] === q.correct
                                        return (
                                            <div key={i} className={`quiz-result-card ${isCorrect ? 'correct' : 'wrong'}`}>
                                                <div className="quiz-result-header">
                                                    <span className={`quiz-result-badge ${isCorrect ? 'correct' : 'wrong'}`}>
                                                        {isCorrect ? '✓ Correct' : '✗ Wrong'}
                                                    </span>
                                                    <span className="quiz-result-num">Q{i + 1}</span>
                                                </div>
                                                <h4 className="quiz-result-question">{q.question}</h4>
                                                <div className="quiz-result-options">
                                                    {Object.entries(q.options).map(([key, value]) => {
                                                        const wasChosen = userAnswers[i] === key
                                                        const isRight = q.correct === key
                                                        let cls = 'quiz-result-option'
                                                        if (isRight) cls += ' correct'
                                                        if (wasChosen && !isRight) cls += ' wrong'
                                                        return (
                                                            <div key={key} className={cls}>
                                                                <span className="quiz-option-key">{key}</span>
                                                                <span className="quiz-option-text">{value}</span>
                                                                {isRight && <span className="quiz-option-icon">✓</span>}
                                                                {wasChosen && !isRight && <span className="quiz-option-icon">✗</span>}
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                                {!isCorrect && (
                                                    <div className="quiz-result-correction">
                                                        <span className="quiz-result-your">Your answer: <strong>{userAnswers[i]} — {q.options[userAnswers[i]]}</strong></span>
                                                        <span className="quiz-result-correct">Correct answer: <strong>{q.correct} — {q.options[q.correct]}</strong></span>
                                                    </div>
                                                )}
                                                {q.explanation && (
                                                    <div className="quiz-explanation">
                                                        <strong>💡 Explanation:</strong> {q.explanation}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    } else {
                                        // Short answer results
                                        return (
                                            <div key={i} className="quiz-result-card">
                                                <div className="quiz-result-header">
                                                    <span className="quiz-result-badge" style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>✍️ Short Answer</span>
                                                    <span className="quiz-result-num">Q{i + 1}</span>
                                                </div>
                                                <h4 className="quiz-result-question">{q.question}</h4>
                                                <div className="short-answer-result">
                                                    <div className="short-answer-yours">
                                                        <strong>Your answer:</strong>
                                                        <p>{userAnswers[i] || <em style={{ color: '#aaa' }}>Not answered</em>}</p>
                                                    </div>
                                                    <div className="short-answer-expected">
                                                        <strong>Expected answer:</strong>
                                                        <p>{q.expected_answer}</p>
                                                    </div>
                                                </div>
                                                {q.explanation && (
                                                    <div className="quiz-explanation">
                                                        <strong>💡 Explanation:</strong> {q.explanation}
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    }
                                })}
                            </div>
                            <div ref={scrollRef} />
                        </>
                    )}

                    {/* ============ DURING QUIZ — One question at a time ============ */}
                    {quizStarted && !submitted && q && (
                        <>
                            {/* Question Navigation Dots */}
                            <div className="quiz-nav-dots">
                                {questions.map((_, i) => (
                                    <button
                                        key={i}
                                        className={`quiz-dot ${currentQ === i ? 'current' : ''} ${userAnswers[i] ? 'answered' : ''}`}
                                        onClick={() => setCurrentQ(i)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            {/* Question Card */}
                            <div className="quiz-question-card">
                                <div className="quiz-q-header">
                                    <span className="quiz-q-badge">Question {currentQ + 1} of {questions.length}</span>
                                </div>
                                <h3 className="quiz-q-text">{q.question}</h3>

                                {q._type === 'mcq' ? (
                                    <div className="quiz-options">
                                        {Object.entries(q.options).map(([key, value]) => {
                                            const isChosen = userAnswers[currentQ] === key
                                            return (
                                                <button
                                                    key={key}
                                                    className={`quiz-option ${isChosen ? 'selected' : ''}`}
                                                    onClick={() => selectAnswer(currentQ, key)}
                                                >
                                                    <span className="quiz-option-key">{key}</span>
                                                    <span className="quiz-option-text">{value}</span>
                                                </button>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <div className="short-answer-input-wrap">
                                        <textarea
                                            className="short-answer-textarea"
                                            placeholder="Type your answer here..."
                                            value={userAnswers[currentQ] || ''}
                                            onChange={(e) => setUserAnswers(prev => ({ ...prev, [currentQ]: e.target.value }))}
                                            rows={4}
                                        />
                                    </div>
                                )}
                            </div>
                            <div ref={scrollRef} />
                        </>
                    )}
                </div>

                {/* Bottom bar — quiz navigation (pinned at bottom like input bar) */}
                {quizStarted && !submitted && (
                    <div className="chat-input-bar">
                        <div className="quiz-footer-row">
                            <button
                                className="quiz-nav-btn"
                                onClick={() => setCurrentQ(prev => prev - 1)}
                                disabled={currentQ === 0}
                            >
                                ← Previous
                            </button>

                            {currentQ < questions.length - 1 ? (
                                <button
                                    className="quiz-nav-btn next"
                                    onClick={() => setCurrentQ(prev => prev + 1)}
                                >
                                    Next →
                                </button>
                            ) : (
                                <button
                                    className={`quiz-submit-btn ${!allAnswered ? 'disabled' : ''}`}
                                    onClick={handleSubmitQuiz}
                                    disabled={!allAnswered}
                                >
                                    ✅ Submit Quiz {!allAnswered && `(${Object.keys(userAnswers).length}/${questions.length})`}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Bottom bar — results actions */}
                {quizStarted && submitted && (
                    <div className="chat-input-bar">
                        <div className="quiz-footer-row" style={{ justifyContent: 'center' }}>
                            <button className="quiz-retake-btn" onClick={handleRetake}>🔄 Retake Quiz</button>
                            <button className="quiz-submit-btn" onClick={handleNewQuiz}>📝 New Quiz</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
