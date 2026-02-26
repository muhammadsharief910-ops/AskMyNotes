import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

function SplitText({ text, innerRef }) {
    const lines = text.split('\n')
    return (
        <span ref={innerRef}>
            {lines.map((line, lineIdx) => (
                <span key={lineIdx}>
                    {line.split(' ').map((word, wordIdx) => (
                        <span key={`${lineIdx}-${wordIdx}`}>
                            <span className="word">
                                {word.split('').map((ch, chIdx) => (
                                    <span className="char" key={chIdx}>{ch}</span>
                                ))}
                            </span>
                            {wordIdx < line.split(' ').length - 1 && <span className="word"> </span>}
                        </span>
                    ))}
                    {lineIdx < lines.length - 1 && <br />}
                </span>
            ))}
        </span>
    )
}

// Split into three distinct rows to match the live design
const row1 = [
    { emoji: '🎯', bg: '#d4a574', label: 'Heuristics' },
    { emoji: '⚖️', bg: '#e8b4d0', label: 'Illusion of Objectivity' },
    { emoji: '⚓', bg: '#e8c84c', label: 'Anchoring Bias' },
    { emoji: '🗿', bg: '#2a2a3a', label: 'Cognitive Bias' },
    { emoji: '🧩', bg: '#d5d0e8', label: "Simpson's Paradox" },
]
const row2 = [
    { emoji: '🧸', bg: '#8ecae6', label: 'Selection Bias' },
    { emoji: '🧪', bg: '#e8a07a', label: 'Scientific Method' },
    { emoji: '🎭', bg: '#9b59b6', label: 'Interquartile Range' },
    { emoji: '😟', bg: '#a0c4e8', label: 'Regret Aversion' },
    { emoji: '♟️', bg: '#7b8fb0', label: 'Game Theory' },
]
const row3 = [
    { emoji: '🌱', bg: '#6dbf6d', label: 'Astroturfing' },
    { emoji: '🛑', bg: '#b0a090', label: 'Status Quo Bias' },
    { emoji: '📊', bg: '#c4b0a0', label: 'Present Bias' },
    { emoji: '💰', bg: '#a08090', label: 'Mental Accounting' },
    { emoji: '🎲', bg: '#8090a0', label: 'Sunk Cost Fallacy' },
    { emoji: '📈', bg: '#90a080', label: 'Base Rate Neglect' },
]

// Duplicate arrays to allow continuous scrolling without blank gaps
const renderRow = (arr) => [...arr, ...arr]

export default function TopicsSection() {
    const titleRef = useRef(null)

    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            if (titleRef.current) {
                const chars = titleRef.current.querySelectorAll('.char')
                gsap.to(chars, {
                    scrollTrigger: { trigger: '.topics-section', start: 'top 80%', toggleActions: 'play none none none' },
                    opacity: 1, y: 0, rotateX: 0, duration: 0.5, stagger: 0.01, ease: 'power3.out'
                })
            }

            gsap.to('.topics-section', {
                scrollTrigger: { trigger: '.topics-section', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            })

            // Horizontal scrub animations
            // Row 1 moves Left
            gsap.fromTo('.row-1',
                { xPercent: 0 },
                {
                    scrollTrigger: { trigger: '.topics-section', scrub: 1, start: 'top bottom', end: 'bottom top' },
                    xPercent: -30, ease: 'none'
                }
            )
            // Row 2 moves Right
            gsap.fromTo('.row-2',
                { xPercent: -30 },
                {
                    scrollTrigger: { trigger: '.topics-section', scrub: 1, start: 'top bottom', end: 'bottom top' },
                    xPercent: 0, ease: 'none'
                }
            )
            // Row 3 moves Left
            gsap.fromTo('.row-3',
                { xPercent: -10 },
                {
                    scrollTrigger: { trigger: '.topics-section', scrub: 1, start: 'top bottom', end: 'bottom top' },
                    xPercent: -40, ease: 'none'
                }
            )
        })

        return cleanup
    }, [])

    return (
        <section className="topics-section animate-on-scroll">
            <div className="topics-header">
                <span className="section-label">WHAT'S INSIDE</span>
                <h2 className="topics-title">
                    <SplitText text="Everything you need for better reasoning" innerRef={titleRef} />
                </h2>
                <p className="topics-subtitle">Take individual lessons that catch your eye, or work through complete courses on core topics.</p>
            </div>
            <div className="topic-rows-container">
                <div className="topic-row row-1">
                    {renderRow(row1).map((t, i) => (
                        <div className="topic-card" key={`r1-${i}`}>
                            <div className="topic-icon" style={{ background: t.bg }}>{t.emoji}</div>
                            <span>{t.label}</span>
                        </div>
                    ))}
                </div>
                <div className="topic-row row-2">
                    {renderRow(row2).map((t, i) => (
                        <div className="topic-card" key={`r2-${i}`}>
                            <div className="topic-icon" style={{ background: t.bg }}>{t.emoji}</div>
                            <span>{t.label}</span>
                        </div>
                    ))}
                </div>
                <div className="topic-row row-3">
                    {renderRow(row3).map((t, i) => (
                        <div className="topic-card" key={`r3-${i}`}>
                            <div className="topic-icon" style={{ background: t.bg }}>{t.emoji}</div>
                            <span>{t.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
