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

function initMagneticButtons() {
    const magneticEls = document.querySelectorAll('.nav-cta, .app-store-badge')
    magneticEls.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect()
            const x = e.clientX - rect.left - rect.width / 2
            const y = e.clientY - rect.top - rect.height / 2
            gsap.to(el, { x: x * 0.3, y: y * 0.3, duration: 0.4, ease: 'power2.out' })
        })
        el.addEventListener('mouseleave', () => {
            gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.3)' })
        })
    })
}

function init3DCards() {
    const cards = document.querySelectorAll('.feature-card, .lesson-card')
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect()
            const x = (e.clientX - rect.left) / rect.width
            const y = (e.clientY - rect.top) / rect.height
            const tiltX = (y - 0.5) * 8
            const tiltY = (x - 0.5) * -8
            card.style.setProperty('--mouse-x', `${x * 100}%`)
            card.style.setProperty('--mouse-y', `${y * 100}%`)
            gsap.to(card, { rotateX: tiltX, rotateY: tiltY, duration: 0.5, ease: 'power2.out', transformPerspective: 800 })
        })
        card.addEventListener('mouseleave', () => {
            gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
        })
    })
}

export default function FeaturesSection() {
    const heading1Ref = useRef(null)
    const heading2Ref = useRef(null)

    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            const featureCards = gsap.utils.toArray('.feature-card')
            featureCards.forEach((card, i) => {
                gsap.to(card, {
                    scrollTrigger: { trigger: card, start: 'top 85%', toggleActions: 'play none none none' },
                    opacity: 1, y: 0, duration: 0.8, delay: i * 0.15, ease: 'power3.out'
                })
            })

                ;[heading1Ref, heading2Ref].forEach((ref, i) => {
                    if (ref.current) {
                        const chars = ref.current.querySelectorAll('.char')
                        gsap.to(chars, {
                            scrollTrigger: { trigger: ref.current.closest('.feature-card'), start: 'top 80%', toggleActions: 'play none none none' },
                            opacity: 1, y: 0, rotateX: 0, duration: 0.5, stagger: 0.015, delay: i * 0.15 + 0.3, ease: 'power3.out'
                        })
                    }
                })

            const skillTags = gsap.utils.toArray('.skill-tag')
            gsap.from(skillTags, {
                scrollTrigger: { trigger: '.skill-tags-grid', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 0, scale: 0.5, y: 20, duration: 0.5, stagger: 0.06, ease: 'back.out(1.7)'
            })

            gsap.to('.phone-mockup', {
                scrollTrigger: { trigger: '.feature-card-beige', start: 'top bottom', end: 'bottom top', scrub: true },
                y: -30, rotation: 2, ease: 'none'
            })

            initMagneticButtons()
            init3DCards()
        })

        return cleanup
    }, [])

    return (
        <section className="features-section" id="features">
            <div className="features-grid">
                <div className="feature-card feature-card-beige animate-on-scroll">
                    <div className="feature-card-content">
                        <h2><SplitText text="The antidote to brain rot" innerRef={heading1Ref} /></h2>
                        <p>Reasonal brings ideas that actively engage your brain, not pre-digested material for passive consumption.</p>
                    </div>
                    <div className="feature-card-visual">
                        <div className="orange-circle"></div>
                        <div className="phone-mockup">
                            <div className="phone-screen">
                                <div className="phone-header">
                                    <strong>Good Morning</strong>
                                    <div className="streak-row">
                                        <span className="streak-icon">🔥</span><span>3</span>
                                        <div className="day-dots">
                                            <span className="dot active">Mo</span>
                                            <span className="dot active">Tu</span>
                                            <span className="dot active">We</span>
                                            <span className="dot">Th</span>
                                            <span className="dot">Fr</span>
                                            <span className="dot highlight">Sa</span>
                                            <span className="dot">Su</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="phone-courses">
                                    <strong>Courses</strong>
                                    <div className="course-cards">
                                        <div className="course-card">
                                            <div className="course-thumb" style={{ background: '#e8d4b0' }}>⚖️</div>
                                            <span className="course-title">Critical Thinking</span>
                                            <span className="course-count">35 Lessons</span>
                                        </div>
                                        <div className="course-card">
                                            <div className="course-thumb" style={{ background: '#d4e4d9' }}>🧠</div>
                                            <span className="course-title">Cognitive Science</span>
                                            <span className="course-count">34 Lessons</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="feature-card feature-card-purple animate-on-scroll">
                    <div className="feature-card-content">
                        <h2><SplitText text="Fundamental skills you'll use every day" innerRef={heading2Ref} /></h2>
                        <p>Critical thinking requires a collection of specific skills you apply in specific situations. Nobody is born good at all of this, but all of it can be learned. That's what Reasonal is for.</p>
                    </div>
                    <div className="skill-tags-grid">
                        <div className="skill-row center">
                            <span className="skill-tag">Data Analysis</span>
                            <span className="skill-tag">Argument Evaluation</span>
                        </div>
                        <div className="skill-row right">
                            <span className="skill-tag">Problem Solving</span>
                            <span className="skill-tag">Media Literacy</span>
                        </div>
                        <div className="skill-row left">
                            <span className="skill-tag">Decision Making</span>
                            <span className="skill-tag">Logical Reasoning</span>
                        </div>
                        <div className="skill-row center-right">
                            <span className="skill-tag">Financial Literacy</span>
                            <span className="skill-tag">Fact-Checking</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
