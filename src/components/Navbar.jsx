import { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext.jsx'

export default function Navbar({ onNavClick, onMenuToggle }) {
    const [menuOpen, setMenuOpen] = useState(false)
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleHamburgerClick = useCallback(() => {
        setMenuOpen(prev => {
            const next = !prev
            onMenuToggle(next)
            // Sync the mobile menu element
            const mobileMenu = document.getElementById('mobileMenu')
            if (mobileMenu) {
                if (next) mobileMenu.classList.add('active')
                else mobileMenu.classList.remove('active')
            }
            return next
        })
    }, [onMenuToggle])

    const handleLinkClick = (e, href) => {
        e.preventDefault()
        if (menuOpen) {
            setMenuOpen(false)
            onMenuToggle(false)
            const mobileMenu = document.getElementById('mobileMenu')
            if (mobileMenu) mobileMenu.classList.remove('active')
        }
        onNavClick(href)
    }

    const handleLogout = async () => {
        await logout()
        navigate('/')
    }

    // Get display name: use displayName, email prefix, or email
    const displayName = user?.displayName || user?.email?.split('@')[0] || user?.email

    return (
        <nav className="navbar" id="navbar">
            <div className="nav-inner">
                <a href="#" className="nav-logo" onClick={(e) => { e.preventDefault(); onNavClick('#hero') }}>
                    <svg className="logo-icon" width="36" height="36" viewBox="0 0 36 36" fill="none">
                        <rect width="36" height="36" rx="8" fill="#C75050" />
                        <rect x="8" y="8" width="8" height="8" rx="2" fill="#fff" />
                        <rect x="20" y="8" width="8" height="8" rx="2" fill="#fff" />
                        <rect x="14" y="14" width="8" height="8" rx="2" fill="#fff" />
                        <rect x="8" y="20" width="8" height="8" rx="2" fill="#fff" />
                        <rect x="20" y="20" width="8" height="8" rx="2" fill="#fff" />
                    </svg>
                    <span className="logo-text">REASONAL</span>
                </a>
                <div className="nav-links">
                    <a href="#about" onClick={(e) => handleLinkClick(e, '#about')}>About</a>
                    <a href="#lessons" onClick={(e) => handleLinkClick(e, '#lessons')}>Lessons</a>
                    <a href="#faq" onClick={(e) => handleLinkClick(e, '#faq')}>FAQ</a>
                </div>
                {user ? (
                    <div className="nav-user-area">
                        <span className="nav-user-email">{displayName}</span>
                        <button className="nav-cta desktop-cta nav-logout-btn" onClick={handleLogout}>Logout</button>
                    </div>
                ) : (
                    <Link to="/signin" className="nav-cta desktop-cta">Try Now</Link>
                )}
                <button className={`hamburger ${menuOpen ? 'active' : ''}`} onClick={handleHamburgerClick} aria-label="Toggle mobile menu">
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                    <span className="hamburger-line"></span>
                </button>
            </div>
        </nav>
    )
}
