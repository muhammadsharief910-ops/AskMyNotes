import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { signUpWithEmail, loginWithGoogle } from '../services/authService.js'

export default function SignUp() {
    const navigate = useNavigate()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (password.length < 6) {
            setError('Password must be at least 6 characters.')
            return
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        setLoading(true)
        try {
            await signUpWithEmail(email, password)
            setSuccess(true)
        } catch (err) {
            setError(err.message || 'Sign up failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleSignUp = async () => {
        setError('')
        try {
            await loginWithGoogle()
            // OAuth redirects
        } catch (err) {
            setError(err.message || 'Google sign-up failed.')
        }
    }

    if (success) {
        return (
            <div className="auth-layout">
                <div className="auth-left">
                    <div className="auth-form-container">
                        <h1>Check your email</h1>
                        <p className="auth-verify-text">
                            We've sent a confirmation link to<br />
                            <strong>{email}</strong>
                        </p>
                        <p className="auth-verify-text">
                            Click the link in the email to activate your account, then come back to sign in.
                        </p>
                        <Link to="/signin">
                            <button className="auth-submit-btn" style={{ marginTop: '20px' }}>
                                Go to Sign In
                            </button>
                        </Link>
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

    return (
        <div className="auth-layout">
            <div className="auth-left">
                <div className="auth-form-container">
                    <h1>Creating your account</h1>

                    <button className="auth-social-btn" onClick={handleGoogleSignUp}>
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
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn" disabled={loading}>
                            {loading ? 'Creating...' : 'Create my account'}
                        </button>

                        <p className="auth-switch">
                            Already have an account? <Link to="/signin">Log in</Link>
                        </p>
                    </form>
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
