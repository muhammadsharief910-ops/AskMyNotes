import { Link } from 'react-router-dom'

export default function MobileMenu({ onNavClick, onMenuToggle }) {
    const handleLinkClick = (e, href) => {
        e.preventDefault()
        // Close menu
        onMenuToggle(false)
        const hamburger = document.querySelector('.hamburger')
        if (hamburger) hamburger.classList.remove('active')
        const mobileMenu = document.getElementById('mobileMenu')
        if (mobileMenu) mobileMenu.classList.remove('active')
        onNavClick(href)
    }

    return (
        <div className="mobile-menu" id="mobileMenu">
            <div className="mobile-nav-links">
                <a href="#about" className="mobile-link" onClick={(e) => handleLinkClick(e, '#about')}>About</a>
                <a href="#lessons" className="mobile-link" onClick={(e) => handleLinkClick(e, '#lessons')}>Lessons</a>
                <a href="#faq" className="mobile-link" onClick={(e) => handleLinkClick(e, '#faq')}>FAQ</a>
                <Link to="/signin" className="nav-cta mobile-cta">Try Now</Link>
            </div>
        </div>
    )
}
