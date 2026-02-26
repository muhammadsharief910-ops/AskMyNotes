import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function SignUp() {
    const [step, setStep] = useState(1)
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState(['', '', '', '', '', ''])
    const inputRefs = useRef([])

    const handleInitialSubmit = (e) => {
        e.preventDefault()
        if (email) {
            setStep(2)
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

    return (
        <div className="auth-layout">
            <div className="auth-left">
                <div className="auth-form-container">
                    <h1>Creating your account</h1>

                    <button className="auth-social-btn">
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                        Continue with Google
                    </button>

                    <div className="auth-divider">
                        <span>or</span>
                    </div>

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
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="confirmPassword">Confirm password</label>
                                <input
                                    type="password"
                                    id="confirmPassword"
                                    required
                                />
                            </div>

                            <button type="submit" className="auth-submit-btn">
                                Create my account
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
                                        ref={(el) => inputRefs.current[index] = el}
                                        className="auth-otp-input"
                                    />
                                ))}
                            </div>

                            <button className="auth-resend-btn" disabled>
                                Return a code (60s)
                            </button>

                            <div className="auth-actions-row">
                                <button type="button" className="auth-back-btn" onClick={() => setStep(1)}>
                                    Back
                                </button>
                                <button type="button" className="auth-submit-btn inline-submit" onClick={() => alert("Verification code submitted (Backend pending)")}>
                                    Create my account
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
