import admin from '../config/firebaseConfig.js';

/**
 * Create a new Firebase Authentication user.
 * @param {string} email
 * @param {string} password
 * @returns {{ uid: string, email: string }}
 */
export async function createUser(email, password) {
    const userRecord = await admin.auth().createUser({
        email,
        password,
        emailVerified: true, // OTP already verified the email
    });

    return {
        uid: userRecord.uid,
        email: userRecord.email,
    };
}
