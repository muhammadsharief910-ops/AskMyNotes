import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

export default function HumansSection() {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.to('.humans-section', {
                scrollTrigger: { trigger: '.humans-section', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            })
            const vitruvianPaths = document.querySelectorAll('.vitruvian-art circle, .vitruvian-art rect')
            gsap.from(vitruvianPaths, {
                scrollTrigger: { trigger: '.vitruvian-art', start: 'top 80%', toggleActions: 'play none none none' },
                opacity: 0, scale: 0.8, duration: 0.4, stagger: 0.05, ease: 'power2.out'
            })
        })

        return cleanup
    }, [])

    return (
        <section className="humans-section animate-on-scroll">
            <div className="humans-card">
                <div className="humans-content">
                    <h2>Made by humans, for humans</h2>
                    <p>The internet is full of apps that can magically create lessons for you in seconds. Ours take weeks. We believe there's a certain quality to teaching that only comes from ideas you've spent enough time with. Good lessons aren't generated—they're researched, drafted, fact-checked, debated, abandoned, started again, rewritten, published, and revisited.</p>
                </div>
                <div className="humans-visual">
                    <div className="vitruvian-art">
                        <svg viewBox="0 0 300 300" width="300" height="300" fill="none">
                            <circle cx="150" cy="150" r="120" stroke="#c09080" strokeWidth="1.5" fill="none" />
                            <rect x="50" y="40" width="200" height="230" stroke="#c09080" strokeWidth="1.5" fill="none" />
                            <rect x="142" y="60" width="16" height="16" fill="#c09080" />
                            <rect x="138" y="76" width="24" height="8" fill="#c09080" />
                            <rect x="142" y="84" width="16" height="40" fill="#c09080" />
                            <rect x="106" y="88" width="36" height="8" fill="#c09080" />
                            <rect x="158" y="88" width="36" height="8" fill="#c09080" />
                            <rect x="90" y="80" width="24" height="8" fill="#c09080" transform="rotate(-20, 102, 84)" />
                            <rect x="186" y="80" width="24" height="8" fill="#c09080" transform="rotate(20, 198, 84)" />
                            <rect x="138" y="124" width="10" height="50" fill="#c09080" transform="rotate(-10, 143, 149)" />
                            <rect x="152" y="124" width="10" height="50" fill="#c09080" transform="rotate(10, 157, 149)" />
                            <rect x="130" y="124" width="10" height="50" fill="#c09080" transform="rotate(-25, 135, 149)" />
                            <rect x="160" y="124" width="10" height="50" fill="#c09080" transform="rotate(25, 165, 149)" />
                        </svg>
                    </div>
                </div>
            </div>
        </section>
    )
}
