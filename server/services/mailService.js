import transporter from '../config/mailConfig.js';

const SENDER = '"Anuruddha Pratap Verification" <anuruddhapratap245@gmail.com>';

/**
 * Send an OTP verification email.
 * @param {string} recipientEmail - The recipient's email address
 * @param {string} otp - The 6-digit OTP code
 */
export async function sendOTP(recipientEmail, otp) {
    const mailOptions = {
        from: SENDER,
        to: recipientEmail,
        subject: 'Your Verification Code',
        text: `Your verification code is: ${otp}\nThis code will expire in 5 minutes.\nIf you did not request this, ignore this email.`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
                <h2 style="color: #C75050; margin-bottom: 24px;">Verification Code</h2>
                <p style="font-size: 16px; color: #333;">Your verification code is:</p>
                <div style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #C75050; margin: 24px 0; text-align: center;">
                    ${otp}
                </div>
                <p style="font-size: 14px; color: #666;">This code will expire in 5 minutes.</p>
                <p style="font-size: 14px; color: #666;">If you did not request this, ignore this email.</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
}
