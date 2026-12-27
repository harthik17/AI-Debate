/**
 * Forgot / Reset Password Page (`/forgot-password`)
 * Connects directly to `POST /api/auth/forgot-password` and `POST /api/auth/reset-password`.
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, Mail, Lock, KeyRound, ArrowLeft, ArrowRight, Loader2, CheckCircle } from 'lucide-react'
import { authService } from '../services/auth.service'
import toast from 'react-hot-toast'
import GradientOrbs from '../components/animations/GradientOrbs'

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return toast.error('Enter your email')
    setLoading(true)
    try {
      const data = await authService.forgotPassword(email.trim())
      if (data.resetToken) {
        setToken(data.resetToken)
        toast.success('Dev reset token generated and filled in below.')
      } else {
        toast.success(data.message || 'Check your email for the reset token.')
      }
      setStep('reset')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Could not start password reset')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 8) return toast.error('Password must be at least 8 characters')
    setLoading(true)
    try {
      await authService.resetPassword(token.trim(), password)
      toast.success('Password reset successful!')
      setStep('done')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid or expired reset token')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pastel-canvas flex items-center justify-center relative overflow-hidden px-4">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] flex items-center justify-center shadow-glow-blue border border-[#C3D0E0]">
              <Brain className="w-6 h-6 text-ink" />
            </div>
            <span className="font-display font-bold text-2xl text-ink">AI Debate Partner</span>
          </Link>
          <h1 className="text-3xl font-display font-bold text-ink mb-2">Reset password</h1>
          <p className="text-ink-secondary text-sm">
            {step === 'request' && 'Enter your account email to generate a reset token.'}
            {step === 'reset' && 'Enter the reset token and choose a new password.'}
            {step === 'done' && 'Your password has been updated.'}
          </p>
        </div>

        <div className="glass-card hud-frame p-8 rounded-2xl border border-[#CFD8E3]">
          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pastel-input rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 btn-primary disabled:opacity-50 rounded-xl">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send Reset Token <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Reset Token</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                  <input
                    type="text"
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste reset token"
                    className="w-full pastel-input rounded-xl pl-11 pr-4 py-3 text-sm font-mono outline-none transition-all"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full pastel-input rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-all"
                    minLength={8}
                    required
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 btn-primary disabled:opacity-50 rounded-xl">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Update Password <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center space-y-5">
              <CheckCircle className="w-12 h-12 text-success mx-auto" />
              <p className="text-ink-secondary text-sm">You can now sign in with your new password.</p>
              <button onClick={() => navigate('/login')} className="w-full py-3.5 btn-primary rounded-xl">
                Go to Sign In
              </button>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-[#4C6585] hover:text-[#3C506B] font-medium">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
