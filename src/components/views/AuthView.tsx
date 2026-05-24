import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../../lib/firebase'

const firebaseConfigured = Boolean(auth?.app?.options)

// Map Firebase auth error codes to friendly messages
function friendlyAuthError(error: unknown): string {
  if (!(error instanceof Error)) return 'Authentication failed. Please try again.'
  const code = (error as { code?: string }).code || ''
  const map: Record<string, string> = {
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Check your connection and try again.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
    'auth/popup-blocked': 'Sign-in popup was blocked by your browser. Please allow popups.',
    'auth/cancelled-popup-request': '',
    'auth/operation-not-allowed': 'This sign-in method is not enabled. Contact support.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/requires-recent-login': 'Please sign in again to continue.',
    'auth/configuration-not-found':
      'Firebase is not configured. Add your .env credentials from the Firebase console.',
  }
  return map[code] || error.message.replace(/Firebase: /g, '').replace(/\s*\(auth\/[^)]+\)/, '')
}

type Mode = 'login' | 'signup' | 'reset'

export function AuthView() {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const clearMessages = () => {
    setErrorMsg('')
    setSuccessMsg('')
  }

  const switchMode = (next: Mode) => {
    setMode(next)
    clearMessages()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    clearMessages()

    if (!firebaseConfigured) {
      setErrorMsg(
        'Firebase is not configured. Please add your VITE_FIREBASE_* environment variables.',
      )
      return
    }

    setLoading(true)
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email)
        setSuccessMsg('Password reset email sent! Check your inbox.')
        return
      }
      if (mode === 'login') {
        await signInWithEmailAndPassword(auth, email, password)
      } else {
        const res = await createUserWithEmailAndPassword(auth, email, password)
        const finalName = name.trim() || email.split('@')[0]
        await updateProfile(res.user, { displayName: finalName })
      }
    } catch (err) {
      setErrorMsg(friendlyAuthError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    clearMessages()
    if (!firebaseConfigured) {
      setErrorMsg(
        'Firebase is not configured. Please add your VITE_FIREBASE_* environment variables.',
      )
      return
    }
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      const msg = friendlyAuthError(err)
      if (msg) setErrorMsg(msg)
    }
  }

  const titleMap: Record<Mode, string> = {
    login: 'Habit Command Center',
    signup: 'Create Your Ascend Profile',
    reset: 'Reset Your Password',
  }
  const subtitleMap: Record<Mode, string> = {
    login: 'Sign in to track habits, streaks, focus, mood, and daily execution.',
    signup: 'Start your habit tracking system with secure cloud sync.',
    reset: "Enter your email and we'll send you a reset link.",
  }
  const buttonMap: Record<Mode, string> = {
    login: 'Sign In',
    signup: 'Create Profile',
    reset: 'Send Reset Email',
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full max-w-md rounded-3xl border border-white/10 p-8 shadow-2xl"
      >
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-v-purple to-v-cyan text-2xl font-bold text-white shadow-[0_0_30px_rgba(139,92,246,0.5)]">
            A
          </div>
          <div className="text-xs font-bold uppercase tracking-[0.28em] text-v-cyan">ASCEND</div>
          <h2 className="mt-2 font-display text-2xl font-bold text-white">{titleMap[mode]}</h2>
          <p className="mt-2 text-sm text-v-muted">{subtitleMap[mode]}</p>
        </div>

        {/* Firebase not configured banner */}
        {!firebaseConfigured && (
          <div className="mb-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-xs text-yellow-300">
            <strong>Setup required:</strong> Add your Firebase credentials to the{' '}
            <code className="font-mono">.env</code> file. Find them in your Firebase Console →
            Project Settings → Your Apps.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {errorMsg}
            </motion.div>
          )}
          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400"
            >
              {successMsg}
            </motion.div>
          )}

          <AnimatePresence mode="popLayout">
            {mode === 'signup' && (
              <motion.div
                key="name"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden"
              >
                <label className="text-xs font-medium uppercase tracking-wider text-v-muted">
                  Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:border-v-cyan focus:outline-none focus:ring-1 focus:ring-v-cyan transition-all"
                  placeholder="Your Name"
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-1">
            <label className="text-xs font-medium uppercase tracking-wider text-v-muted">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:border-v-cyan focus:outline-none focus:ring-1 focus:ring-v-cyan transition-all"
              placeholder="you@domain.com"
            />
          </div>

          <AnimatePresence mode="popLayout">
            {mode !== 'reset' && (
              <motion.div
                key="password"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-1 overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium uppercase tracking-wider text-v-muted">
                    Password
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('reset')}
                      className="text-xs text-v-cyan hover:text-white transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-white/30 focus:border-v-cyan focus:outline-none focus:ring-1 focus:ring-v-cyan transition-all"
                  placeholder="••••••••"
                  minLength={6}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full rounded-xl bg-gradient-to-r from-v-purple to-v-cyan px-4 py-3 font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.3)] transition-all hover:shadow-[0_0_30px_rgba(139,92,246,0.5)] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Processing...
              </span>
            ) : (
              buttonMap[mode]
            )}
          </button>

          {mode !== 'reset' && (
            <>
              <div className="relative flex items-center gap-2 py-1">
                <div className="flex-1 border-t border-white/10" />
                <span className="text-xs text-v-muted">or</span>
                <div className="flex-1 border-t border-white/10" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white transition-all hover:bg-white/10 active:scale-[0.98] flex items-center justify-center gap-2"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </button>
            </>
          )}
        </form>

        <div className="mt-6 text-center text-sm text-v-muted">
          {mode === 'login' && (
            <>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-medium text-v-cyan hover:text-white transition-colors"
              >
                Sign up
              </button>
            </>
          )}
          {mode === 'signup' && (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-medium text-v-cyan hover:text-white transition-colors"
              >
                Log in
              </button>
            </>
          )}
          {mode === 'reset' && (
            <>
              Remember your password?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-medium text-v-cyan hover:text-white transition-colors"
              >
                Back to login
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
