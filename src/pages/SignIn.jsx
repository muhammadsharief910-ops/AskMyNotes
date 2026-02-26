import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginWithEmail, loginWithGoogle, resetPassword } from '../services/authService.js'

export default function SignIn() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [resetSent, setResetSent] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await loginWithEmail(email, password)
            navigate('/')
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setError('')
        try {
            await loginWithGoogle()
            // OAuth redirects, so no navigate needed
        } catch (err) {
            setError(err.message || 'Google sign-in failed.')
        }
    }

    const handleForgotPassword = async () => {
        if (!email) {
            setError('Enter your email first, then click "Forgot your password?"')
            return
        }
        try {
            await resetPassword(email)
            setResetSent(true)
        } catch (err) {
            setError(err.message)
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
                    {resetSent && <p className="auth-verify-text" style={{ color: '#27ae60' }}>Password reset link sent! Check your email.</p>}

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
                                <a href="#" className="forgot-link" onClick={(e) => { e.preventDefault(); handleForgotPassword() }}>
                                    Forgot your password?
                                </a>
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
                        <svg className="auth-logo-icon" width="80" height="80" viewBox="0 0 80 80" fill="none">
                            <image href="/logo.png" width="80" height="80" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    )
}
