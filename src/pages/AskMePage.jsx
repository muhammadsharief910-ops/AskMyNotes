import AskMeSection from '../components/AskMeSection.jsx'
import { Link } from 'react-router-dom'

export default function AskMePage() {
    return (
        <div className="askme-page" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <nav className="askme-page-nav">
                <Link to="/" className="askme-back-link">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <polyline points="12,4 6,10 12,16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Back to Library
                </Link>
                <div style={{ width: '140px' }}></div>
            </nav>
            <AskMeSection />
        </div>
    )
}
