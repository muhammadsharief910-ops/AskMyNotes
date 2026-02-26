import { Router } from 'express';
import { generateOTP, verifyOTP, clearOTP } from '../services/otpService.js';
import { sendOTP } from '../services/mailService.js';
import { createUser } from '../services/firebaseService.js';

const router = Router();

/**
 * POST /auth/send-otp
 * Body: { email }
 * Generates an OTP and sends it to the provided email.
 */
router.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.includes('@')) {
            return res.status(400).json({ error: 'A valid email is required.' });
        }

        const { otp } = generateOTP(email);
        await sendOTP(email, otp);

        res.json({ message: 'Verification code sent successfully.' });
    } catch (error) {
        // Cooldown error
        if (error.cooldownRemaining) {
            return res.status(429).json({
                error: error.message,
                cooldownRemaining: error.cooldownRemaining,
            });
        }

        console.error('send-otp error:', error.message);
        res.status(500).json({ error: 'Failed to send verification code. Please try again.' });
    }
});

/**
 * POST /auth/verify-otp
 * Body: { email, otp, password }
 * Verifies OTP, creates Firebase user, clears OTP.
 */
router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp, password } = req.body;

        if (!email || !otp || !password) {
            return res.status(400).json({ error: 'Email, OTP, and password are required.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ error: 'Password must be at least 6 characters.' });
        }

        // Verify the OTP
        verifyOTP(email, otp);

        // Create Firebase user
        const user = await createUser(email, password);

        // Clear OTP after successful creation
        clearOTP(email);

        res.json({
            message: 'Account created successfully.',
            user: { uid: user.uid, email: user.email },
        });
    } catch (error) {
        console.error('verify-otp error:', error.message);

        // Firebase duplicate-email error
        if (error.code === 'auth/email-already-exists') {
            return res.status(409).json({ error: 'An account with this email already exists.' });
        }

        res.status(400).json({ error: error.message });
    }
});

/**
 * POST /auth/resend-otp
 * Body: { email }
 * Re-generates OTP with 30s cooldown and resends.
 */
router.post('/resend-otp', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.includes('@')) {
            return res.status(400).json({ error: 'A valid email is required.' });
        }

        const { otp } = generateOTP(email);
        await sendOTP(email, otp);

        res.json({ message: 'New verification code sent successfully.' });
    } catch (error) {
        if (error.cooldownRemaining) {
            return res.status(429).json({
                error: error.message,
                cooldownRemaining: error.cooldownRemaining,
            });
        }

        console.error('resend-otp error:', error.message);
        res.status(500).json({ error: 'Failed to resend verification code. Please try again.' });
    }
});

export default router;
