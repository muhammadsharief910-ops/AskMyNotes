import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

export default function WhySection() {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            const highlightLines = document.querySelectorAll('.highlight-line')
            highlightLines.forEach((line) => {
                gsap.fromTo(line,
                    { color: 'rgba(24, 29, 31, 0.2)' },
                    {
                        scrollTrigger: { trigger: line, start: 'top 80%', end: 'top 50%', scrub: true },
                        color: 'rgba(24, 29, 31, 1)', ease: 'none'
                    }
                )
            })

            gsap.from('.why-icon', {
                scrollTrigger: { trigger: '.why-icon', start: 'top 85%' },
                rotation: -180, scale: 0, opacity: 0, duration: 1, ease: 'back.out(1.7)'
            })

            document.querySelectorAll('.illustration').forEach(ill => {
                const speed = parseFloat(ill.dataset.speed) || 0.3
                gsap.to(ill, {
                    scrollTrigger: { trigger: '.why-section', start: 'top bottom', end: 'bottom top', scrub: true },
                    y: -100 * speed, ease: 'none'
                })
            })
        })

        return cleanup
    }, [])

    return (
        <section className="why-section" id="about">
            <div className="why-illustrations">
                <div className="illustration ill-thinker" data-speed="0.3">
                    <div className="ill-card">
                        <svg viewBox="0 0 120 140" fill="none" width="120" height="140">
                            <rect width="120" height="140" rx="16" fill="#e8e4df" />
                            <circle cx="60" cy="50" r="25" fill="#c4bfb8" opacity="0.5" />
                            <rect x="45" y="80" width="30" height="40" rx="4" fill="#c4bfb8" opacity="0.5" />
                            <circle cx="60" cy="45" r="12" fill="#a09890" />
                        </svg>
                    </div>
                </div>
                <div className="illustration ill-scales" data-speed="0.5">
                    <div className="ill-card">
                        <svg viewBox="0 0 110 130" fill="none" width="110" height="130">
                            <rect width="110" height="130" rx="16" fill="#e8e4df" />
                            <line x1="55" y1="30" x2="55" y2="90" stroke="#a09890" strokeWidth="3" />
                            <line x1="25" y1="50" x2="85" y2="50" stroke="#a09890" strokeWidth="3" />
                            <circle cx="25" cy="70" r="15" fill="none" stroke="#a09890" strokeWidth="2" />
                            <circle cx="85" cy="60" r="15" fill="none" stroke="#a09890" strokeWidth="2" />
                        </svg>
                    </div>
                </div>
                <div className="illustration ill-mic" data-speed="0.4">
                    <div className="ill-card">
                        <svg viewBox="0 0 100 120" fill="none" width="100" height="120">
                            <rect width="100" height="120" rx="16" fill="#e8e4df" />
                            <rect x="35" y="20" width="30" height="50" rx="15" fill="#a09890" />
                            <line x1="50" y1="70" x2="50" y2="90" stroke="#a09890" strokeWidth="3" />
                            <line x1="30" y1="90" x2="70" y2="90" stroke="#a09890" strokeWidth="3" />
                        </svg>
                    </div>
                </div>
                <div className="illustration ill-calc" data-speed="0.6">
                    <div className="ill-card">
                        <svg viewBox="0 0 100 120" fill="none" width="100" height="120">
                            <rect width="100" height="120" rx="16" fill="#e8e4df" />
                            <rect x="20" y="15" width="60" height="90" rx="8" fill="#c4bfb8" />
                            <rect x="25" y="20" width="50" height="20" rx="4" fill="#a09890" />
                            <rect x="25" y="48" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="44" y="48" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="63" y="48" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="25" y="66" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="44" y="66" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="63" y="66" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="25" y="84" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="44" y="84" width="12" height="12" rx="2" fill="#a09890" />
                            <rect x="63" y="84" width="12" height="12" rx="2" fill="#a09890" />
                        </svg>
                    </div>
                </div>
                <div className="illustration ill-eye" data-speed="0.35">
                    <div className="ill-card">
                        <svg viewBox="0 0 120 100" fill="none" width="120" height="100">
                            <rect width="120" height="100" rx="16" fill="#e8e4df" />
                            <ellipse cx="60" cy="50" rx="35" ry="20" fill="none" stroke="#a09890" strokeWidth="2" />
                            <circle cx="60" cy="50" r="12" fill="#a09890" />
                            <circle cx="60" cy="50" r="5" fill="#e8e4df" />
                        </svg>
                    </div>
                </div>
                <div className="illustration ill-hand" data-speed="0.45">
                    <div className="ill-card">
                        <svg viewBox="0 0 110 130" fill="none" width="110" height="130">
                            <rect width="110" height="130" rx="16" fill="#e8e4df" />
                            <rect x="45" y="30" width="20" height="70" rx="10" fill="#a09890" />
                            <rect x="30" y="35" width="15" height="55" rx="7" fill="#c4bfb8" />
                            <rect x="65" y="35" width="15" height="55" rx="7" fill="#c4bfb8" />
                        </svg>
                    </div>
                </div>
            </div>
            <div className="why-content">
                <h2 className="section-label">WHY REASONAL?</h2>
                <div className="why-text-container">
                    <p className="why-text" data-animate="highlight">
                        <span className="highlight-line">As discerning adults, we're expected to</span>
                        <span className="highlight-line">think clearly, evaluate sources, resist</span>
                        <span className="highlight-line">manipulation, and make good decisions.</span>
                    </p>
                    <p className="why-text" data-animate="highlight">
                        <span className="highlight-line">Oddly, though, we're rarely taught</span>
                        <span className="highlight-line">how to do any of this systematically,</span>
                        <span className="highlight-line">the way we're taught reading or math.</span>
                    </p>
                    <div className="why-icon">
                        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                            <rect x="14" y="2" width="12" height="12" rx="2" stroke="#a09890" strokeWidth="1.5" fill="none" />
                            <rect x="2" y="14" width="12" height="12" rx="2" stroke="#a09890" strokeWidth="1.5" fill="none" />
                            <rect x="26" y="14" width="12" height="12" rx="2" stroke="#a09890" strokeWidth="1.5" fill="none" />
                            <rect x="14" y="26" width="12" height="12" rx="2" stroke="#a09890" strokeWidth="1.5" fill="none" />
                        </svg>
                    </div>
                    <p className="why-text why-text-final" data-animate="highlight">
                        <span className="highlight-line">With Reasonal, we're changing that.</span>
                    </p>
                </div>
            </div>
        </section>
    )
}
