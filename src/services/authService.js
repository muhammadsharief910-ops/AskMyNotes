import { supabase } from '../config/supabase.js'

/**
 * Sign up with email and password via Supabase.
 */
export async function signUpWithEmail(email, password) {
    const { data, error } = await supabase.auth.signUp({
        email,
        password,
    })
    if (error) throw error
    return data
}

/**
 * Log in with email and password via Supabase.
 */
export async function loginWithEmail(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    })
    if (error) throw error
    return data.user
}

/**
 * Log in with Google via Supabase OAuth.
 */
export async function loginWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: window.location.origin,
        },
    })
    if (error) throw error
    return data
}

/**
 * Log out the current user.
 */
export async function logout() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
}

/**
 * Send password reset email.
 */
export async function resetPassword(email) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/signin`,
    })
    if (error) throw error
    return data
}
