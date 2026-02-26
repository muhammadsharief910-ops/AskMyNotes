import AskMeSection from '../components/AskMeSection.jsx'
import Footer from '../components/Footer.jsx'
import { useFiles } from '../utils/FileContext.jsx'
import { Link } from 'react-router-dom'

export default function AskMePage() {
    const { uploadedFiles } = useFiles()

    return (
        <div className="askme-page">
            <nav className="askme-page-nav">
                <Link to="/" className="askme-back-link">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <polyline points="12,4 6,10 12,16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Back to Library
                </Link>
                <span className="askme-page-title">Ask Me</span>
                <div style={{ width: '140px' }}></div>
            </nav>
            <AskMeSection uploadedFiles={uploadedFiles} />
            <Footer />
        </div>
    )
}
