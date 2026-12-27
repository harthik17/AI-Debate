/**
 * Landing Hero Section
 * Pulls live fallacy preview examples from `GET /api/fallacies/library`
 * instead of hardcoded demo chat messages.
 */
import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Zap, Play, ArrowRight, AlertTriangle, CheckCircle, Brain, Loader2 } from 'lucide-react'
import { fallacyService } from '../../services/fallacy.service'
import { FALLACY_COLORS } from '../../constants'
import type { FallacyLibraryItem } from '../../types'

interface PreviewMessage {
  sender: 'user' | 'ai'
  text: string
  fallacy?: { name: string; category: string; color: string; bg: string }
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
      ))}
    </div>
  )
}

export default function HeroSection() {
  const { data: libraryData, isLoading } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })

  const previewMessages = useMemo<PreviewMessage[]>(() => {
    const items: FallacyLibraryItem[] = (libraryData?.fallacies || []).slice(0, 2)
    return items.flatMap((f) => [
      {
        sender: 'user' as const,
        text: f.example.replace(/^"|"$/g, ''),
        fallacy: {
          name: f.name,
          category: f.category,
          color: FALLACY_COLORS[f.type] || '#6D6F94',
          bg: '#F2F4F8',
        },
      },
      {
        sender: 'ai' as const,
        text: `${f.description} Better phrasing: ${f.correctedExample}`,
      },
    ])
  }, [libraryData])

  const [visibleCount, setVisibleCount] = useState(0)
  const [showTyping, setShowTyping] = useState(false)

  useEffect(() => {
    if (previewMessages.length === 0) return
    setVisibleCount(0)
    setShowTyping(false)

    const timers: ReturnType<typeof setTimeout>[] = []
    previewMessages.forEach((msg, i) => {
      const baseDelay = i * 2100
      if (msg.sender === 'ai') {
        timers.push(setTimeout(() => setShowTyping(true), baseDelay - 900))
      }
      timers.push(setTimeout(() => {
        setShowTyping(false)
        setVisibleCount(i + 1)
      }, baseDelay + 250))
    })

    const resetTimer = setTimeout(() => {
      setVisibleCount(0)
    }, previewMessages.length * 2100 + 3500)
    timers.push(resetTimer)

    return () => timers.forEach(clearTimeout)
  }, [previewMessages, visibleCount === 0 ? 0 : 1])

  const flaggedCount = previewMessages.slice(0, visibleCount).filter((m) => m.fallacy).length

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Precision architectural grid */}
      <div className="absolute inset-0 bg-grid opacity-55" />

      {/* Subtle horizon scanlines */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute h-px w-full"
            style={{ top: `${26 + i * 24}%`, background: 'linear-gradient(90deg, transparent, rgba(141,163,189,0.45), transparent)' }}
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 11 + i * 3, repeat: Infinity, ease: 'linear', delay: i * 2.5 }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2.5 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-8"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#5F8A7C]" />
              <Brain className="w-3.5 h-3.5 text-primary-500" />
              GEMINI AI · HUGGING FACE NLP
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold leading-[1.04] tracking-tight mb-6"
            >
              <span className="text-ink">Think</span>{' '}
              <span className="gradient-text">Sharper.</span>
              <br />
              <span className="text-ink">Argue</span>{' '}
              <span className="gradient-text">Better.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-lg sm:text-xl text-ink-secondary leading-relaxed mb-10 max-w-lg"
            >
              Practice real-time debates with AI while detecting logical fallacies instantly.
              Train your critical thinking like athletes train their bodies.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-wrap gap-4 mb-12"
            >
              <Link to="/register"
                className="group flex items-center gap-3 px-8 py-4 btn-primary rounded-2xl text-base"
              >
                <Zap className="w-4 h-4 text-[#4C6585]" />
                Start Debating
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#demo"
                className="group flex items-center gap-3 px-8 py-4 btn-glass rounded-2xl text-base"
              >
                <Play className="w-4 h-4 text-primary-500" />
                Watch Demo
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
              className="flex flex-wrap items-center gap-6"
            >
              {[
                { text: 'Live backend API connected' },
                { text: 'Hybrid fallacy detection' },
                { text: 'Free to start' },
              ].map(({ text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-ink-secondary">
                  <CheckCircle className="w-4 h-4 text-success" />
                  {text}
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Live API-backed HUD Console */}
          <motion.div
            initial={{ opacity: 0, x: 36 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="relative"
          >
            <div className="absolute -inset-3 bg-gradient-to-br from-[#DCE5F0]/55 via-transparent to-[#DEE8E4]/55 rounded-3xl blur-2xl" />

            <div className="relative glass-card hud-frame p-6 rounded-2xl border border-[#C7D3E1]">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E1E7EF]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] flex items-center justify-center border border-[#BECBD9]">
                    <Brain className="w-5 h-5 text-[#4C6585]" />
                  </div>
                  <div>
                    <div className="text-ink font-display font-semibold text-sm">Aria — AI Debate Coach</div>
                    <div className="flex items-center gap-1.5 hud-label text-success">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" />
                      API Connected
                    </div>
                  </div>
                </div>
                <div className="bg-[#EEF2F6] px-3 py-1 rounded-md hud-label text-ink-secondary border border-[#CFD8E3]">
                  LIVE FEED
                </div>
              </div>

              <div className="space-y-4 min-h-[280px]">
                {isLoading ? (
                  <div className="h-[260px] flex items-center justify-center gap-2 text-ink-muted text-sm">
                    <Loader2 className="w-4 h-4 animate-spin" /> Connecting to backend...
                  </div>
                ) : previewMessages.length === 0 ? (
                  <div className="h-[260px] flex items-center justify-center text-ink-muted text-sm text-center px-6">
                    Start the backend server to stream live fallacy examples here, or jump to the demo below.
                  </div>
                ) : (
                  <AnimatePresence>
                    {previewMessages.slice(0, visibleCount).map((msg, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.35, type: 'spring', stiffness: 220 }}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-[85%] ${msg.sender === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
                          {msg.sender === 'ai' && (
                            <div className="flex items-center gap-2 mb-1">
                              <div className="w-5 h-5 rounded-md bg-[#E6EDF5] border border-[#C7D3E1] flex items-center justify-center">
                                <Brain className="w-3 h-3 text-[#4C6585]" />
                              </div>
                              <span className="hud-label text-ink-muted">Aria</span>
                            </div>
                          )}
                          <div className={`px-4 py-3 rounded-xl text-sm leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-[#E9EFF6] text-ink border border-[#C8D4E2]'
                              : 'bg-white/90 text-ink border border-[#DCE3EC]'
                          } ${msg.fallacy ? 'border-b-2' : ''}`}
                            style={msg.fallacy ? { borderBottomColor: msg.fallacy.color } : {}}
                          >
                            {msg.fallacy ? (
                              <span className="fallacy-highlight">{msg.text}</span>
                            ) : msg.text}
                          </div>
                          {msg.fallacy && (
                            <div
                              className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-mono font-medium"
                              style={{ background: msg.fallacy.bg, border: `1px solid ${msg.fallacy.color}40`, color: msg.fallacy.color }}
                            >
                              <AlertTriangle className="w-3 h-3" />
                              {msg.fallacy.name.toUpperCase()} · {msg.fallacy.category.toUpperCase()}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}

                <AnimatePresence>
                  {showTyping && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="flex justify-start"
                    >
                      <div className="bg-white/90 rounded-xl border border-[#DCE3EC]">
                        <TypingIndicator />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="mt-4 pt-4 border-t border-[#E1E7EF]">
                <a href="#demo" className="flex items-center gap-3 pastel-input rounded-xl px-4 py-2.5 text-sm text-ink-soft hover:border-[#9FB2C9] transition-colors">
                  <span className="flex-1">Test your own argument in the live terminal...</span>
                  <span className="w-8 h-8 rounded-lg bg-[#D5E0EC] border border-[#B5C6D9] flex items-center justify-center">
                    <ArrowRight className="w-4 h-4 text-[#3A4A5E]" />
                  </span>
                </a>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-5 -right-4 glass-dark px-4 py-2.5 rounded-xl border border-[#C7D3E1]"
            >
              <div className="hud-label text-ink-muted">Library Size</div>
              <div className="text-xl font-mono font-bold text-ink">{libraryData?.total ?? '—'}</div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -bottom-5 -left-4 glass-dark px-4 py-2.5 rounded-xl border border-[#E1D4BD]"
            >
              <div className="hud-label text-ink-muted">Flags Shown</div>
              <div className="text-xl font-mono font-bold text-warning">{String(flaggedCount).padStart(2, '0')}</div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-ink-soft"
      >
        <span className="hud-label">Scroll</span>
        <div className="w-px h-8 bg-gradient-to-b from-[#A5B6CA] to-transparent" />
      </motion.div>
    </section>
  )
}
