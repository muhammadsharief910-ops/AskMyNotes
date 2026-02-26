import { Link } from 'react-router-dom'

export default function SignIn() {
    return (
        <div className="auth-layout">
            <div className="auth-left">
                <div className="auth-form-container">
                    <h1>Log in</h1>

                    <button className="auth-social-btn">
                        <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" />
                        Continue with Google
                    </button>

                    <div className="auth-divider">
                        <span>or</span>
                    </div>

                    <form className="auth-form" onSubmit={(e) => e.preventDefault()}>
                        <div className="form-group">
                            <label htmlFor="email">Email</label>
                            <input
                                type="email"
                                id="email"
                                placeholder="john@doe.com"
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
                                required
                            />
                        </div>

                        <button type="submit" className="auth-submit-btn">
                            Log in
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
