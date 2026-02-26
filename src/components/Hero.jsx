import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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

export default function Hero() {
    const heroTitleRef = useRef(null)

    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.from('.hero-subtitle', {
                opacity: 0, y: 30, duration: 0.8, delay: 0.2, ease: 'power3.out'
            })

            if (heroTitleRef.current) {
                const chars = heroTitleRef.current.querySelectorAll('.char')
                gsap.to(chars, {
                    opacity: 1, y: 0, rotateX: 0,
                    duration: 0.6, stagger: 0.02, delay: 0.4, ease: 'power3.out'
                })
            }

            gsap.to('.cloud-1', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }, y: -80, x: 40 })
            gsap.to('.cloud-2', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }, y: -120, x: -60 })
            gsap.to('.cloud-3', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }, y: -60, x: 80 })
            gsap.to('.cloud-4', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }, y: -100, x: -30 })
            gsap.to('.cloud-5', { scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }, y: -140, x: 50 })

            gsap.to('.hero-content', {
                scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
                y: 100, opacity: 0
            })

            ScrollTrigger.create({
                trigger: '.hero',
                start: 'top top',
                end: '100px top',
                onLeave: () => {
                    gsap.to('.navbar', {
                        background: 'rgba(214, 232, 247, 0.85)',
                        backdropFilter: 'blur(20px)',
                        boxShadow: '0 2px 20px rgba(0,0,0,0.06)',
                        duration: 0.3
                    })
                },
                onEnterBack: () => {
                    gsap.to('.navbar', {
                        background: 'transparent',
                        backdropFilter: 'blur(0px)',
                        boxShadow: 'none',
                        duration: 0.3
                    })
                }
            })
        })

        return cleanup
    }, [])

    return (
        <section className="hero" id="hero">
            <div className="hero-bg">
                <div className="cloud cloud-1"></div>
                <div className="cloud cloud-2"></div>
                <div className="cloud cloud-3"></div>
                <div className="cloud cloud-4"></div>
                <div className="cloud cloud-5"></div>
            </div>
            <div className="hero-content">
                <span className="hero-subtitle">YOUR STUDY COMPANION</span>
                <h1 className="hero-title">
                    <SplitText text={"Ask My\nNotes"} innerRef={heroTitleRef} />
                </h1>
                <p className="hero-desc">Upload your notes. Get instant answers, flashcards, and AI‑powered questions — all from your own study material.</p>
            </div>
        </section>
    )
}
