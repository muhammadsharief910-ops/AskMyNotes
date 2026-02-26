import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginWithEmail, loginWithGoogle } from '../services/authService.js'

export default function SignIn() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await loginWithEmail(email, password)
            navigate('/askme')
        } catch (err) {
            // Map Firebase error codes to friendly messages
            const code = err?.code || ''
            if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
                setError('Invalid email or password.')
            } else if (code === 'auth/too-many-requests') {
                setError('Too many attempts. Please try again later.')
            } else {
                setError(err.message || 'Login failed. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setError('')
        try {
            await loginWithGoogle()
            navigate('/askme')
        } catch (err) {
            if (err.code !== 'auth/popup-closed-by-user') {
                setError(err.message || 'Google sign-in failed.')
            }
        }
    }

    return (
        <div className="auth-layout">
            <div className="auth-left">
                <div className="auth-form-container">
                    <h1>Log in</h1>

                    <button className="auth-social-btn" onClick={handleGoogleLogin}>
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                        Continue with Google
                    </button>

                    <div className="auth-divider">
                        <span>or</span>
                    </div>

                    {error && <p className="auth-verify-text" style={{ color: '#e74c3c' }}>{error}</p>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="john@doe.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <div className="label-with-link">
                                <label htmlFor="password">Password</label>
                                <a href="#" className="forgot-link">Forgot your password?</a>
                            </div>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Logging in...' : 'Log in'}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Don't have an account? <Link to="/signup">Register</Link>
                    </p>
                </div>
            </div>

            <div className="auth-right">
                <div className="auth-brand">
                    <Link to="/">
                        <svg className="auth-logo-icon" width="80" height="80" viewBox="0 0 36 36" fill="none">
                            <rect width="36" height="36" rx="8" fill="#C75050" />
                            <rect x="8" y="8" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="20" y="8" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="14" y="14" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="8" y="20" width="8" height="8" rx="2" fill="#fff" />
                            <rect x="20" y="20" width="8" height="8" rx="2" fill="#fff" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    )
}
