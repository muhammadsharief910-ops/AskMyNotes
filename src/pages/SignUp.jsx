import { useState, useRef, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { sendOtp, resendOtp, verifyOtpAndCreateAccount, loginWithGoogle } from '../services/authService.js'

export default function SignUp() {
    const navigate = useNavigate()
    const [step, setStep] = useState(1)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [resendTimer, setResendTimer] = useState(0)
    const inputRefs = useRef([])

    // Resend countdown timer
    useEffect(() => {
        if (resendTimer <= 0) return
        const id = setInterval(() => setResendTimer((t) => t - 1), 1000)
        return () => clearInterval(id)
    }, [resendTimer])

    const handleInitialSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (!email) return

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
            await sendOtp(email)
            setResendTimer(30)
            setStep(2)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleVerifyAndCreate = async () => {
        setError('')
        const otpString = otp.join('')

        if (otpString.length !== 6) {
            setError('Please enter the complete 6-digit code.')
            return
        }

        setLoading(true)
        try {
            await verifyOtpAndCreateAccount(email, otpString, password)
            navigate('/signin')
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const handleResend = async () => {
        setError('')
        try {
            await resendOtp(email)
            setResendTimer(30)
            setOtp(['', '', '', '', '', ''])
        } catch (err) {
            setError(err.message)
            if (err.cooldownRemaining) {
                setResendTimer(err.cooldownRemaining)
            }
        }
    }

    const handleGoogleSignUp = async () => {
        setError('')
        try {
            await loginWithGoogle()
            navigate('/askme')
        } catch (err) {
            setError(err.message)
        }
    }

    const handleOtpChange = (index, value) => {
        if (!/^[0-9]*$/.test(value)) return

        const newOtp = [...otp]
        newOtp[index] = value
        setOtp(newOtp)

        if (value && index < 5) {
            inputRefs.current[index + 1].focus()
        }
    }

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus()
        }
    }

    const handleOtpPaste = useCallback((e) => {
        e.preventDefault()
        const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
        if (!pasted) return
        const digits = pasted.split('')
        const newOtp = [...otp]
        digits.forEach((d, i) => { newOtp[i] = d })
        setOtp(newOtp)
        const focusIdx = Math.min(digits.length, 5)
        inputRefs.current[focusIdx]?.focus()
    }, [otp])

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

                    {step === 1 ? (
                        <form className="auth-form" onSubmit={handleInitialSubmit}>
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
                                {loading ? 'Sending code...' : 'Create my account'}
                            </button>

                            <p className="auth-switch">
                                Already have an account? <Link to="/signin">Log in</Link>
                            </p>
                        </form>
                    ) : (
                        <div className="auth-verification">
                            <p className="auth-verify-text">
                                A 6-digit verification code has been sent to address<br />
                                <strong>{email}</strong>
                            </p>
                            <p className="auth-verify-text">
                                The code is valid for 5 minutes. Don't forget to check your spam.
                            </p>

                            <div className="auth-otp-container">
                                {otp.map((digit, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        value={digit}
                                        onChange={(e) => handleOtpChange(index, e.target.value)}
                                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                        onPaste={index === 0 ? handleOtpPaste : undefined}
                                        ref={(el) => inputRefs.current[index] = el}
                                        className="auth-otp-input"
                                    />
                                ))}
                            </div>

                            <button
                                className="auth-resend-btn"
                                disabled={resendTimer > 0}
                                onClick={handleResend}
                            >
                                {resendTimer > 0 ? `Return a code (${resendTimer}s)` : 'Resend code'}
                            </button>

                            <div className="auth-actions-row">
                                <button type="button" className="auth-back-btn" onClick={() => { setStep(1); setError(''); setOtp(['', '', '', '', '', '']); }}>
                                    Back
                                </button>
                                <button type="button" className="auth-submit-btn inline-submit" onClick={handleVerifyAndCreate} disabled={loading}>
                                    {loading ? 'Creating...' : 'Create my account'}
                                </button>
                            </div>

                            <p className="auth-switch">
                                Already have an account? <Link to="/signin">Log in</Link>
                            </p>
                        </div>
                    )}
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
