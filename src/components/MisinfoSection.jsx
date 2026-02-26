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

export default function MisinfoSection() {
    const titleRef = useRef(null)

    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.to('.misinfo-section', {
                scrollTrigger: { trigger: '.misinfo-section', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            })
            gsap.from('.misinfo-badge', {
                scrollTrigger: { trigger: '.misinfo-section', start: 'top 80%', toggleActions: 'play none none none' },
                y: -30, opacity: 0, scale: 0.8, duration: 0.7, ease: 'back.out(1.7)'
            })

            if (titleRef.current) {
                const chars = titleRef.current.querySelectorAll('.char')
                gsap.to(chars, {
                    scrollTrigger: { trigger: '.misinfo-section', start: 'top 75%', toggleActions: 'play none none none' },
                    opacity: 1, y: 0, rotateX: 0, duration: 0.5, stagger: 0.015, delay: 0.3, ease: 'power3.out'
                })
            }
        })

        return cleanup
    }, [])

    return (
        <section className="misinfo-section animate-on-scroll">
            <div className="misinfo-content">
                <div className="misinfo-badge">
                    <span className="fb-icon">f</span>
                    <span>why would they lie about this</span>
                </div>
                <span className="section-label">YES, YOU</span>
                <h2 className="misinfo-title">
                    <SplitText text={"Protect yourself\nfrom misinformation"} innerRef={titleRef} />
                </h2>
                <p className="misinfo-subtitle">Learn to recognize manipulation and AI slop</p>
            </div>
        </section>
    )
}
