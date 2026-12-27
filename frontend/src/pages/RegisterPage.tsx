import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Brain, Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight, Loader2, Check } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/auth.service'
import toast from 'react-hot-toast'
import GradientOrbs from '../components/animations/GradientOrbs'

const DIFFICULTY_OPTIONS = [
  { value: 'beginner', label: 'Beginner', desc: 'New to debate', color: '#4F7D70' },
  { value: 'intermediate', label: 'Intermediate', desc: 'Some experience', color: '#997744' },
  { value: 'advanced', label: 'Advanced', desc: 'Experienced debater', color: '#9B5F69' },
  { value: 'expert', label: 'Expert', desc: 'Professional level', color: '#6D6F94' },
]

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', difficultyLevel: 'beginner' })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const { login } = useAuthStore()
  const navigate = useNavigate()

  const passwordStrength = (pwd: string) => {
    let score = 0
    if (pwd.length >= 8) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++
    return score
  }

  const strength = passwordStrength(form.password)
  const strengthColors = ['#B48890', '#CBB385', '#C7AF82', '#7BA195', '#4F7D70']
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong']

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.password.length < 8) return toast.error('Password must be at least 8 characters')
    setLoading(true)
    try {
      const data = await authService.register(form)
      login(data.user, data.token)
      toast.success('Welcome to AI Debate Partner!')
      navigate('/dashboard')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen pastel-canvas flex items-center justify-center relative overflow-hidden px-4 py-12">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] flex items-center justify-center shadow-glow-blue border border-[#C3D0E0]">
              <Brain className="w-6 h-6 text-ink" />
            </div>
            <span className="font-display font-bold text-2xl text-ink">AI Debate Partner</span>
          </Link>
          <h1 className="text-3xl font-display font-black text-ink mb-2">Create your account</h1>
          <p className="text-ink-secondary">Start your critical thinking journey today</p>
        </div>

        <div className="glass-card p-8 rounded-3xl border border-[#CFD8E3]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-ink mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder="debatemaster" minLength={3} maxLength={30}
                  className="w-full pastel-input rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-all"
                  required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full pastel-input rounded-xl pl-11 pr-4 py-3 text-sm outline-none transition-all"
                  required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-soft" />
                <input type={showPassword ? 'text' : 'password'} value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  className="w-full pastel-input rounded-xl pl-11 pr-12 py-3 text-sm outline-none transition-all"
                  required />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-1.5 flex-1 rounded-full transition-all duration-300"
                        style={{ background: i <= strength ? strengthColors[strength] : '#E6ECF3' }} />
                    ))}
                  </div>
                  <span className="text-xs font-medium" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</span>
                </div>
              )}
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-ink mb-3">Your debate level</label>
              <div className="grid grid-cols-2 gap-2">
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <button key={opt.value} type="button"
                    onClick={() => setForm({ ...form, difficultyLevel: opt.value })}
                    className={`p-3 rounded-xl border text-left transition-all duration-200 ${
                      form.difficultyLevel === opt.value
                        ? 'border-[#8EA4BF] bg-[#E6ECF3]'
                        : 'border-[#D4DCE6] bg-white/75 hover:bg-[#F2F5F8]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-ink text-sm font-semibold">{opt.label}</span>
                      {form.difficultyLevel === opt.value && <Check className="w-3.5 h-3.5 text-[#4C6585]" />}
                    </div>
                    <span className="text-ink-muted text-xs">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-3 py-4 btn-primary disabled:opacity-50 rounded-xl">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Zap className="w-5 h-5" />Create Account<ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-ink-secondary text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-[#4C6585] hover:text-[#3C506B] font-semibold transition-colors">Sign in</Link>
          </p>
          <p className="mt-3 text-center text-ink-muted text-xs">
            By creating an account, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
