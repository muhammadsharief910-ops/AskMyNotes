import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

export default function DownloadSection() {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.to('.download-section', {
                scrollTrigger: { trigger: '.download-section', start: 'top 85%', toggleActions: 'play none none none' },
                opacity: 1, y: 0, duration: 0.8, ease: 'power3.out'
            })
            gsap.from('.download-phone', {
                scrollTrigger: { trigger: '.download-section', start: 'top 80%', toggleActions: 'play none none none' },
                y: 80, opacity: 0, rotation: 5, duration: 1, ease: 'power3.out'
            })
            gsap.to('.download-phone', {
                y: -10, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut'
            })
        })

        return cleanup
    }, [])

    return (
        <section className="download-section animate-on-scroll">
            <div className="download-card">
                <div className="download-content">
                    <h2>Download Reasonal</h2>
                    <a href="#" className="app-store-badge">
                        <svg width="180" height="60" viewBox="0 0 180 60" fill="none">
                            <rect width="180" height="60" rx="10" stroke="#181D1F" strokeWidth="2" fill="none" />
                            <text x="68" y="22" fill="#181D1F" fontSize="10" fontFamily="Archivo">Download on the</text>
                            <text x="68" y="42" fill="#181D1F" fontSize="20" fontWeight="bold" fontFamily="Archivo">App Store</text>
                            <text x="24" y="38" fill="#181D1F" fontSize="24">🍎</text>
                        </svg>
                    </a>
                </div>
                <div className="download-visual">
                    <div className="download-phone">
                        <div className="phone-frame">
                            <div className="profile-screen">
                                <div className="profile-header" style={{ background: 'linear-gradient(135deg, #9b87c2, #7b6ba2)' }}>
                                    <div className="profile-avatar">👤</div>
                                    <div className="profile-name">Ray</div>
                                    <div className="profile-xp"><strong>2,240</strong> XP</div>
                                    <div className="profile-rank">Investigator</div>
                                </div>
                                <div className="profile-stats">
                                    <div className="stat"><span className="stat-val">🔥 3</span><span className="stat-label">Current streak</span></div>
                                    <div className="stat"><span className="stat-val">📚 27</span><span className="stat-label">Lessons</span></div>
                                    <div className="stat"><span className="stat-val">⚡ 32</span><span className="stat-label">Longest streak</span></div>
                                    <div className="stat"><span className="stat-val">⏱️ 162 min</span><span className="stat-label">Study time</span></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
