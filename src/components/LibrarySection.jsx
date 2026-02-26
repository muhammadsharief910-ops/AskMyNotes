import { useState, useRef, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import * as pdfjsLib from 'pdfjs-dist'

// Configure the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`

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

export { generatePdfThumbnail, generateImageThumbnail, isImageFile, isPdfFile }

export default function LibrarySection({ uploadedFiles, setUploadedFiles }) {
    const [filter, setFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const fileInputRef = useRef(null)

    const processFiles = useCallback(async (files) => {
        const validFiles = files.filter(f => isPdfFile(f) || isImageFile(f))
        if (validFiles.length === 0) return

        const newEntries = await Promise.all(validFiles.map(async (f) => {
            let thumbnail = null
            const fileType = isPdfFile(f) ? 'pdf' : 'image'

            if (fileType === 'pdf') {
                thumbnail = await generatePdfThumbnail(f)
            } else {
                thumbnail = generateImageThumbnail(f)
            }

            return {
                id: Date.now() + Math.random(),
                name: f.name,
                size: f.size < 1024 * 1024
                    ? (f.size / 1024).toFixed(1) + ' KB'
                    : (f.size / (1024 * 1024)).toFixed(1) + ' MB',
                date: new Date().toLocaleDateString(),
                file: f,
                fileType,
                thumbnail,
                objectUrl: URL.createObjectURL(f)
            }
        }))

        setUploadedFiles(prev => [...prev, ...newEntries])
    }, [])

    // Cleanup object URLs on unmount
    useEffect(() => {
        return () => {
            uploadedFiles.forEach(entry => {
                if (entry.objectUrl) URL.revokeObjectURL(entry.objectUrl)
                if (entry.fileType === 'image' && entry.thumbnail) URL.revokeObjectURL(entry.thumbnail)
            })
        }
    }, [])

    const handleFileUpload = (e) => {
        processFiles(Array.from(e.target.files))
        e.target.value = ''
    }

    const handleDrop = (e) => {
        e.preventDefault()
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

    const filteredFiles = uploadedFiles.filter(entry => {
        if (searchQuery) {
            return entry.name.toLowerCase().includes(searchQuery.toLowerCase())
        }
        return true
    }).sort((a, b) => {
        if (filter === 'latest') return b.id - a.id
        return 0
    })

    // Show at most 5 slots
    const displaySlots = Array.from({ length: 5 }, (_, i) => filteredFiles[i] || null)

    return (
        <section className="library-section" id="library">
            <h2 className="section-label">MY LIBRARY</h2>

            <div className="library-grid">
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

                    {/* File slots row */}
                    <div className="library-pdf-row">
                        {displaySlots.map((entry, i) => (
                            <div
                                key={entry ? entry.id : `empty-${i}`}
                                className={`library-pdf-slot ${entry ? 'has-pdf' : ''}`}
                                onClick={() => handleFileClick(entry)}
                            >
                                {entry ? (
                                    <>
                                        {entry.thumbnail ? (
                                            <div className="pdf-thumbnail-wrap">
                                                <img
                                                    src={entry.thumbnail}
                                                    alt={entry.name}
                                                    className="pdf-thumbnail"
                                                />
                                            </div>
                                        ) : (
                                            <div className="pdf-icon-wrap">
                                                <svg width="28" height="32" viewBox="0 0 28 32" fill="none">
                                                    <path d="M2 4C2 2.89543 2.89543 2 4 2H18L26 10V28C26 29.1046 25.1046 30 24 30H4C2.89543 30 2 29.1046 2 28V4Z" fill="#C75050" opacity="0.15" stroke="#C75050" strokeWidth="1.5" />
                                                    <path d="M18 2V10H26" stroke="#C75050" strokeWidth="1.5" />
                                                    <text x="14" y="23" textAnchor="middle" fill="#C75050" fontSize="7" fontWeight="700">PDF</text>
                                                </svg>
                                            </div>
                                        )}
                                        <span className="pdf-name">{entry.name.length > 18 ? entry.name.slice(0, 15) + '...' : entry.name}</span>
                                        <span className="pdf-meta">{entry.size}</span>
                                    </>
                                ) : (
                                    <div className="pdf-empty-state">
                                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" opacity="0.3">
                                            <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 2" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {uploadedFiles.length === 0 && (
                        <p className="library-empty-msg">Your uploaded notes will show here</p>
                    )}
                </div>

                {/* CENTER: Upload area */}
                <div
                    className="library-upload"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,image/*"
                        multiple
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                    />
                    <div className="upload-circle">
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                            <line x1="20" y1="8" x2="20" y2="32" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                            <line x1="8" y1="20" x2="32" y2="20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                    </div>
                    <span className="upload-label">Upload your files</span>
                    <span className="upload-sublabel">PDFs & images · Click or drag & drop</span>
                </div>

                {/* RIGHT COLUMN: Ask Me & Answer Me */}
                <div className="library-right">
                    <Link to="/askme" className="library-action-btn ask-btn">
                        <div className="action-btn-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                                <text x="12" y="16" textAnchor="middle" fill="currentColor" fontSize="13" fontWeight="700">?</text>
                            </svg>
                        </div>
                        <span className="action-btn-title">Ask Me</span>
                        <span className="action-btn-desc">Test your knowledge with AI-generated questions from your notes</span>
                    </Link>
                    <Link to="/answerme" className="library-action-btn answer-btn">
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
