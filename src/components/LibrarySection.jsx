import { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import * as pdfjsLib from 'pdfjs-dist'
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import NotebookSidebar from './NotebookSidebar.jsx'
import { useAuth } from '../utils/AuthContext.jsx'
import { useNotebooks } from '../utils/NotebookContext.jsx'
import { useFiles } from '../utils/FileContext.jsx'

// Configure the worker using local import (cdnjs doesn't have v5.x)
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl

// Generate a thumbnail from a PDF file (renders first page to canvas)
async function generatePdfThumbnail(file) {
    try {
        const arrayBuffer = await file.arrayBuffer()
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 0.5 })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        const ctx = canvas.getContext('2d')
        await page.render({ canvasContext: ctx, viewport }).promise
        return canvas.toDataURL('image/png')
    } catch {
        return null
    }
}

// Generate a thumbnail from an image file
function generateImageThumbnail(file) {
    return URL.createObjectURL(file)
}

function isImageFile(file) {
    return file.type.startsWith('image/')
}

function isPdfFile(file) {
    return file.type === 'application/pdf'
}

// Extract all text from a PDF file
async function extractPdfText(file) {
    try {
        const arrayBuffer = await file.arrayBuffer()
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

export { generatePdfThumbnail, generateImageThumbnail, isImageFile, isPdfFile }

export default function LibrarySection() {
    const [filter, setFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [showSubjectPrompt, setShowSubjectPrompt] = useState(false)
    const [uploading, setUploading] = useState(false)
    const fileInputRef = useRef(null)
    const { user } = useAuth()
    const { activeNotebook } = useNotebooks()
    const { uploadedFiles, uploadFile, deleteFile, loadingFiles } = useFiles()
    const navigate = useNavigate()

    // Gate interactive actions behind auth
    const requireAuth = (callback) => {
        if (!user) {
            navigate('/signin')
            return
        }
        callback()
    }

    // Gate upload behind subject selection
    const requireSubject = (callback) => {
        if (!activeNotebook) {
            setShowSubjectPrompt(true)
            setTimeout(() => setShowSubjectPrompt(false), 3000)
            return
        }
        callback()
    }

    // Combined gate: auth first, then subject
    const requireAuthAndSubject = (callback) => {
        requireAuth(() => requireSubject(callback))
    }

    const processFiles = useCallback(async (files) => {
        const validFiles = files.filter(f => isPdfFile(f) || isImageFile(f))
        if (validFiles.length === 0 || !activeNotebook) return

        setUploading(true)
        try {
            for (const f of validFiles) {
                let text = ''
                const fileType = isPdfFile(f) ? 'pdf' : 'image'

                if (fileType === 'pdf') {
                    text = await extractPdfText(f)
                    console.log('[UPLOAD] Extracted text length:', text.length, 'preview:', text.substring(0, 100))
                }

                const result = await uploadFile(f, fileType, text, activeNotebook.id)
                console.log('[UPLOAD] Upload result:', result ? { id: result.id, textLen: result.text?.length } : 'null')
            }
        } catch (err) {
            console.error('Upload failed:', err)
        } finally {
            setUploading(false)
        }
    }, [activeNotebook, uploadFile])

    const handleFileUpload = (e) => {
        processFiles(Array.from(e.target.files))
        e.target.value = ''
    }

    const handleDrop = (e) => {
        e.stopPropagation()
        processFiles(Array.from(e.dataTransfer.files))
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        e.stopPropagation()
    }

    const handleFileClick = (entry) => {
        if (entry && entry.objectUrl) {
            window.open(entry.objectUrl, '_blank')
        }
    }

    const handleDeleteFile = async (e, entry) => {
        e.stopPropagation() // prevent opening the file
        if (!window.confirm(`Delete "${entry.name}"? This cannot be undone.`)) return
        try {
            await deleteFile(entry.id, entry.storagePath)
        } catch (err) {
            console.error('Delete failed:', err)
        }
    }

    const filteredFiles = uploadedFiles.filter(entry => {
        if (searchQuery) {
            return entry.name.toLowerCase().includes(searchQuery.toLowerCase())
        }
        return true
    }).sort((a, b) => {
        if (filter === 'latest') return b.id - a.id
        return 0
    })



    return (
        <section className="library-section" id="library">
            <h2 className="section-label">MY LIBRARY</h2>

            <div className="library-grid">
                {/* NOTEBOOKS PANEL */}
                <NotebookSidebar />

                {/* LEFT COLUMN: Filters + file slots */}
                <div className="library-left">
                    {/* Top row: filter buttons + search */}
                    <div className="library-top-row">
                        <div className="library-filters">
                            <button
                                className={`library-filter-btn ${filter === 'all' ? 'active' : ''}`}
                                onClick={() => setFilter('all')}
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                                    <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                                    <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                                    <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                                </svg>
                                All Notes
                            </button>
                            <button
                                className={`library-filter-btn ${filter === 'latest' ? 'active' : ''}`}
                                onClick={() => setFilter('latest')}
                            >
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                                    <polyline points="8,4 8,8 11,10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Latest Notes
                            </button>
                        </div>
                        <div className="library-search">
                            <svg className="library-search-icon" width="18" height="18" viewBox="0 0 18 18" fill="none">
                                <circle cx="7.5" cy="7.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                                <line x1="12" y1="12" x2="16" y2="16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search your notes..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="library-search-input"
                            />
                        </div>
                    </div>

                    {/* File list */}
                    {filteredFiles.length > 0 ? (
                        <div className="library-file-list">
                            {filteredFiles.map(entry => (
                                <div
                                    key={entry.id}
                                    className="library-file-row"
                                    onClick={() => handleFileClick(entry)}
                                >
                                    <div className="library-file-icon">
                                        {entry.thumbnail ? (
                                            <img src={entry.thumbnail} alt="" className="library-file-thumb" />
                                        ) : (
                                            <svg width="22" height="26" viewBox="0 0 28 32" fill="none">
                                                <path d="M2 4C2 2.89543 2.89543 2 4 2H18L26 10V28C26 29.1046 25.1046 30 24 30H4C2.89543 30 2 29.1046 2 28V4Z" fill="#C75050" opacity="0.15" stroke="#C75050" strokeWidth="1.5" />
                                                <path d="M18 2V10H26" stroke="#C75050" strokeWidth="1.5" />
                                                <text x="14" y="23" textAnchor="middle" fill="#C75050" fontSize="7" fontWeight="700">PDF</text>
                                            </svg>
                                        )}
                                    </div>
                                    <div className="library-file-info">
                                        <span className="library-file-name">{entry.name}</span>
                                        <span className="library-file-size">{entry.size}</span>
                                    </div>
                                    <button
                                        className="library-file-delete"
                                        onClick={(e) => handleDeleteFile(e, entry)}
                                        title="Delete file"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="library-empty-msg">
                            {uploadedFiles.length === 0
                                ? 'Your uploaded notes will show here'
                                : 'No files match your search'}
                        </p>
                    )}
                </div>

                {/* CENTER: Upload area */}
                <div
                    className={`library-upload ${showSubjectPrompt ? 'shake' : ''}`}
                    onClick={() => requireAuthAndSubject(() => fileInputRef.current?.click())}
                    onDrop={(e) => { e.preventDefault(); requireAuthAndSubject(() => handleDrop(e)) }}
                    onDragOver={handleDragOver}
                >
                    {showSubjectPrompt && (
                        <div className="subject-prompt-toast">
                            📂 Please select or create a subject first
                        </div>
                    )}
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,image/*"
                        multiple
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                    />
                    <div className="upload-circle">
                        {uploading ? (
                            <div className="upload-spinner"></div>
                        ) : (
                            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                                <line x1="20" y1="8" x2="20" y2="32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                                <line x1="8" y1="20" x2="32" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                        )}
                    </div>
                    <span className="upload-label">{uploading ? 'Uploading...' : 'Upload your files'}</span>
                    <span className="upload-sublabel">PDFs & images · Click or drag & drop</span>
                </div>

                {/* RIGHT COLUMN: Ask Me & Answer Me */}
                <div className="library-right">
                    <Link to={user ? '/askme' : '/signin'} className="library-action-btn ask-btn">
                        <div className="action-btn-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                                <text x="12" y="16" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">?</text>
                            </svg>
                        </div>
                        <span className="action-btn-title">Ask Me</span>
                        <span className="action-btn-desc">Test your knowledge with AI-generated questions from your notes</span>
                    </Link>
                    <Link to={user ? '/answerme' : '/signin'} className="library-action-btn answer-btn">
                        <div className="action-btn-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path d="M21 11.5C21 16.75 16.97 21 12 21C10.36 21 8.82 20.54 7.5 19.74L3 21L4.39 16.88C3.52 15.5 3 13.84 3 12C3 6.75 7.03 3 12 3C16.97 3 21 6.75 21 11.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                                <circle cx="8" cy="12" r="1" fill="currentColor" />
                                <circle cx="12" cy="12" r="1" fill="currentColor" />
                                <circle cx="16" cy="12" r="1" fill="currentColor" />
                            </svg>
                        </div>
                        <span className="action-btn-title">Answer Me</span>
                        <span className="action-btn-desc">Get instant AI answers from your uploaded study material</span>
                    </Link>
                </div>
            </div>
        </section>
    )
}
