// In-memory OTP store
// Structure: Map<email, { otp: string, expiresAt: number, lastSentAt: number }>
const otpStore = new Map();

const OTP_EXPIRY_MS = 5 * 60 * 1000;     // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000;     // 30 seconds

/**
 * Generate a 6-digit numeric OTP for the given email.
 * Enforces a 30-second cooldown between sends.
 * Returns { otp, cooldownRemaining } or throws on cooldown violation.
 */
export function generateOTP(email) {
    const existing = otpStore.get(email);

    if (existing) {
        const elapsed = Date.now() - existing.lastSentAt;
        if (elapsed < RESEND_COOLDOWN_MS) {
            const remaining = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
            const error = new Error(`Please wait ${remaining} seconds before requesting a new code.`);
            error.cooldownRemaining = remaining;
            throw error;
        }
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000)); // 6-digit

    otpStore.set(email, {
        otp,
        expiresAt: Date.now() + OTP_EXPIRY_MS,
        lastSentAt: Date.now(),
    });

    return { otp };
}

/**
 * Verify the OTP for the given email.
 * Returns true if valid, throws descriptive error otherwise.
 */
export function verifyOTP(email, otp) {
    const record = otpStore.get(email);

    if (!record) {
        throw new Error('No verification code found. Please request a new one.');
    }

    if (Date.now() > record.expiresAt) {
        otpStore.delete(email);
        throw new Error('Verification code has expired. Please request a new one.');
    }

    if (record.otp !== otp) {
        throw new Error('Invalid verification code. Please try again.');
    }

    return true;
}

/**
 * Remove the OTP entry for the given email.
 */
export function clearOTP(email) {
    otpStore.delete(email);
}
