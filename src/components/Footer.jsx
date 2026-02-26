import { useEffect } from 'react'
import gsap from 'gsap'
import { onLoaderDone } from '../utils/loaderDone.js'

export default function Footer({ onNavClick }) {
    useEffect(() => {
        const cleanup = onLoaderDone(() => {
            gsap.from('.footer-inner', {
                scrollTrigger: { trigger: '.footer', start: 'top 90%', toggleActions: 'play none none none' },
                opacity: 0, y: 30, duration: 0.8, ease: 'power2.out'
            })
        })

        return cleanup
    }, [])

    const handleLinkClick = (e, href) => {
        e.preventDefault()
        onNavClick(href)
    }

    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-left">
                    <a href="#" className="footer-logo" onClick={(e) => handleLinkClick(e, '#hero')}>
                        <svg className="logo-icon" width="32" height="32" viewBox="0 0 36 36" fill="none">
                            <rect width="36" height="36" rx="8" fill="#C75050" />
                            <rect x="8" y="8" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="20" y="8" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="14" y="14" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="8" y="20" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="20" y="20" width="8" height="8" rx="2" fill="#fff" />
                        </svg>
                        <span className="logo-text">REASONAL</span>
                    </a>
                    <div className="social-icons">
                        <a href="#" className="social-icon" aria-label="Instagram">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="2" y="2" width="20" height="20" rx="5" />
                                <circle cx="12" cy="12" r="5" />
                                <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none" />
                            </svg>
                        </a>
                        <a href="#" className="social-icon" aria-label="Threads">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                                <text x="7" y="17" fill="currentColor" stroke="none" fontSize="14" fontWeight="bold">@</text>
                            </svg>
                        </a>
                        <a href="#" className="social-icon" aria-label="LinkedIn">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                                <rect x="2" y="9" width="4" height="12" />
                                <circle cx="4" cy="4" r="2" />
                            </svg>
                        </a>
                    </div>
                </div>
                <div className="footer-columns">
                    <div className="footer-col">
                        <h3>Company</h3>
                        <a href="#">iOS App</a>
                        <a href="#">Press</a>
                    </div>
                    <div className="footer-col">
                        <h3>Resources</h3>
                        <a href="#about" onClick={(e) => handleLinkClick(e, '#about')}>About</a>
                        <a href="#lessons" onClick={(e) => handleLinkClick(e, '#lessons')}>Lessons</a>
                        <a href="#faq" onClick={(e) => handleLinkClick(e, '#faq')}>FAQ</a>
                    </div>
                    <div className="footer-col">
                        <h3>Support</h3>
                        <a href="#">Terms of Service</a>
                        <a href="#">Privacy Policy</a>
                        <a href="mailto:support@reasonal.co">Contact Us</a>
                    </div>
                </div>
            </div>
            <div className="footer-bottom">
                <p>© Copyright 2026. All Rights Reserved.</p>
            </div>
        </footer>
    )
}
