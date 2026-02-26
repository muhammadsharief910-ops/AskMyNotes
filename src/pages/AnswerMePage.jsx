import AnswerMeSection from '../components/AnswerMeSection.jsx'
import { Link } from 'react-router-dom'

export default function AnswerMePage() {
    return (
        <div className="answerme-page" style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
            <nav className="askme-page-nav answerme-nav">
                <Link to="/" className="askme-back-link">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <polyline points="12,4 6,10 12,16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Back to Library
                </Link>
                <div style={{ width: '140px' }}></div>
            </nav>
            <AnswerMeSection />
        </div>
    )
}
