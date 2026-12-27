import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Menu, X, Zap, LogOut, User, BarChart3, BookOpen, Swords, Shuffle, Mic } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { NAV_LINKS } from '../../constants'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { isAuthenticated, user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()
  const isLanding = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
    setUserMenuOpen(false)
  }

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass-dark border-b border-[#CFD8E3] py-3' : 'py-5 bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] flex items-center justify-center shadow-glow-sm border border-[#BECBD9] group-hover:border-[#9EB2C8] transition-all duration-200">
                <Brain className="w-5 h-5 text-[#4C6585]" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#6A9185] border-2 border-[#F4F6F9]" />
            </div>
            <div>
              <span className="font-display font-bold text-lg text-ink tracking-tight">AI Debate</span>
              <span className="font-display font-bold text-lg gradient-text tracking-tight"> Partner</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          {isLanding && (
            <div className="hidden md:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  className="text-sm text-ink-secondary hover:text-ink transition-colors duration-200 font-medium"
                >
                  {link.label}
                </a>
              ))}
            </div>
          )}

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-3 glass px-3.5 py-2 rounded-xl hover:bg-white transition-all duration-200"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#DFE7F0] border border-[#C3D0E0] flex items-center justify-center text-xs font-bold text-[#3F536D]">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-ink">{user?.username}</span>
                  <div className="flex items-center gap-1 text-xs font-mono text-warning font-semibold">
                    <Zap className="w-3 h-3" />
                    {user?.xp?.toLocaleString()}
                  </div>
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 glass-dark rounded-xl overflow-hidden border border-[#CFD8E3]"
                    >
                      <Link to="/dashboard" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <BarChart3 className="w-4 h-4" /> Dashboard
                      </Link>
                      <Link to="/profile" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                      <Link to="/learn" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <BookOpen className="w-4 h-4" /> Learning Hub
                      </Link>
                      <Link to="/ai-vs-ai" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <Swords className="w-4 h-4" /> AI vs AI
                      </Link>
                      <Link to="/topics" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <Shuffle className="w-4 h-4" /> Topic Generator
                      </Link>
                      <Link to="/voice-debate" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink hover:bg-[#EDF1F6] transition-colors">
                        <Mic className="w-4 h-4" /> Voice Debate
                      </Link>
                      <div className="border-t border-[#E0E6EE]" />
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-error hover:bg-[#F5EAEC] transition-colors">
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm text-ink-secondary hover:text-ink transition-colors font-medium px-4 py-2">
                  Sign In
                </Link>
                <Link to="/register"
                  className="btn-primary text-sm px-5 py-2.5 rounded-xl flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Start Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden glass p-2 rounded-lg text-ink"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-dark border-t border-[#D3DCE7] mt-3"
          >
            <div className="px-4 py-4 space-y-1.5">
              {isLanding && NAV_LINKS.map((link) => (
                <a key={link.label} href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6] transition-colors">
                  {link.label}
                </a>
              ))}
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Dashboard</Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Profile</Link>
                  <Link to="/learn" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Learn</Link>
                  <Link to="/ai-vs-ai" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">AI vs AI</Link>
                  <Link to="/topics" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Topics</Link>
                  <Link to="/voice-debate" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Voice Debate</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-error rounded-lg hover:bg-[#F5EAEC]">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2 text-ink-secondary hover:text-ink rounded-lg hover:bg-[#EDF1F6]">Sign In</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-4 py-2 btn-primary rounded-xl text-center font-semibold">Start Free</Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  )
}
