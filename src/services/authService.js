import { signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase.js';

const API_BASE = '/api/auth';

/**
 * Safely parse a fetch response as JSON.
 * Throws a friendly error if the backend is unreachable.
 */
async function safeJson(res) {
    const text = await res.text();
    if (!text) {
        throw new Error('Server is not responding. Make sure the backend is running on port 5000.');
    }
    try {
        return JSON.parse(text);
    } catch {
        throw new Error('Server returned an unexpected response. Make sure the backend is running.');
    }
}

/**
 * Request an OTP to be sent to the given email.
 */
export async function sendOtp(email) {
    const res = await fetch(`${API_BASE}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });

    const data = await safeJson(res);

    if (!res.ok) {
        const error = new Error(data.error || 'Failed to send verification code.');
        error.cooldownRemaining = data.cooldownRemaining;
        throw error;
    }

    return data;
}

/**
 * Resend the OTP to the given email.
 */
export async function resendOtp(email) {
    const res = await fetch(`${API_BASE}/resend-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
    });

    const data = await safeJson(res);

    if (!res.ok) {
        const error = new Error(data.error || 'Failed to resend verification code.');
        error.cooldownRemaining = data.cooldownRemaining;
        throw error;
    }

    return data;
}

/**
 * Verify OTP and create Firebase account.
 */
export async function verifyOtpAndCreateAccount(email, otp, password) {
    const res = await fetch(`${API_BASE}/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, password }),
    });

    const data = await safeJson(res);

    if (!res.ok) {
        throw new Error(data.error || 'Verification failed.');
    }

    return data;
}

/**
 * Log in with email and password via Firebase client SDK.
 */
export async function loginWithEmail(email, password) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
}

/**
 * Log in with Google via Firebase popup.
 */
export async function loginWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
}

/**
 * Log out the current user.
 */
export async function logout() {
    await signOut(auth);
}
