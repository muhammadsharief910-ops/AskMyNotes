import { Navigate } from 'react-router-dom'
import { useAuth } from '../utils/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                color: '#5a3e32',
                fontSize: '1rem',
                fontFamily: 'inherit'
            }}>
                Loading...
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/signin" replace />
    }

    return children
}
