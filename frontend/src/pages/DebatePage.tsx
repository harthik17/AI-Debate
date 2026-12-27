/**
 * Text Debate Page (`/debate`)
 * Orchestrates debate setup, live chat turns, rapid-fire countdown, and summary view.
 * Reusable UI pieces live under `src/components/debate/`.
 */
import React, { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Send, Pause, Play, Square, Zap, ArrowLeft, Loader2,
  MessageSquare, TrendingUp, Clock, HelpCircle,
} from 'lucide-react'
import { useDebateStore } from '../store/debateStore'
import { useAuthStore } from '../store/authStore'
import { debateService } from '../services/debate.service'
import { AI_PERSONALITIES, DIFFICULTY_COLORS } from '../constants'
import toast from 'react-hot-toast'
import GradientOrbs from '../components/animations/GradientOrbs'
import ArgumentStrengthMeter from '../components/debate/ArgumentStrengthMeter'
import FallacyPanel from '../components/debate/FallacyPanel'
import MessageBubble from '../components/debate/MessageBubble'
import DebateSummaryScreen from '../components/debate/DebateSummaryScreen'
import type { Fallacy, DebateSummary } from '../types'

// ─── Main DebatePage ───────────────────────────────────────────
export default function DebatePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const {
    currentDebate, messages, isTyping, isLoading,
    setCurrentDebate, addMessage, setMessages, setTyping, setLoading,
    clearDebate, lastArgumentScores, setLastArgumentScores, adaptiveDifficulty,
    setAdaptiveDifficulty,
  } = useDebateStore()

  const [setupMode, setSetupMode]           = useState(!currentDebate)
  const [topic, setTopic]                   = useState(searchParams.get('topic') || '')
  const [difficulty, setDifficulty]         = useState<string>(user?.difficultyLevel || 'intermediate')
  const [aiPersonality, setAiPersonality]   = useState('logical')
  const [userPosition, setUserPosition]     = useState('')
  const [debateMode, setDebateMode]         = useState<'classic' | 'cross_examination' | 'rapid_fire'>('classic')
  const [inputText, setInputText]           = useState('')
  const [isPaused, setIsPaused]             = useState(false)
  const [activeFallacy, setActiveFallacy]   = useState<Fallacy | null>(null)
  const [showSummary, setShowSummary]       = useState(false)
  const [summary, setSummary]               = useState<DebateSummary | null>(null)
  const [turnCount, setTurnCount]           = useState(0)
  const [rapidFireLeft, setRapidFireLeft]   = useState(60)
  const [showStrengthMeter, setShowStrengthMeter] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef       = useRef<HTMLTextAreaElement>(null)
  const rapidFireTimer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  // Rapid fire countdown
  useEffect(() => {
    if (debateMode !== 'rapid_fire' || !currentDebate || isPaused || isTyping) return
    rapidFireTimer.current = setInterval(() => {
      setRapidFireLeft(t => {
        if (t <= 1) {
          clearInterval(rapidFireTimer.current!)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(rapidFireTimer.current!)
  }, [debateMode, currentDebate, isPaused, isTyping, turnCount])

  const startDebate = async () => {
    if (!topic.trim()) return toast.error('Please enter a debate topic')
    setLoading(true)
    try {
      const data = await debateService.startDebate({
        topic, difficulty, aiPersonality, userPosition,
        debateMode, adaptiveDifficulty: false,
      })
      setCurrentDebate(data.debate)
      setMessages([{
        id:        data.openingMessage.id,
        sender:    'ai',
        content:   data.openingMessage.content,
        timestamp: data.openingMessage.timestamp,
      }])
      setSetupMode(false)
      setTurnCount(1)
      if (debateMode === 'rapid_fire') setRapidFireLeft(60)
      toast.success('Debate started!')
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to start debate')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!inputText.trim() || !currentDebate || isPaused) return
    const content = inputText.trim()
    setInputText('')
    setTyping(true)
    if (debateMode === 'rapid_fire') setRapidFireLeft(60)

    const tempId = `temp-${Date.now()}`
    addMessage({ id: tempId, sender: 'user', content, timestamp: new Date().toISOString() })

    try {
      const data = await debateService.sendMessage(currentDebate.id, content)
      const { messages: cur } = useDebateStore.getState()
      const userMsg = {
        ...data.userMessage,
        argumentScores: data.userMessage.argumentScores,
      }
      setMessages([...cur.filter(m => m.id !== tempId), userMsg, data.aiMessage])
      setTurnCount(t => t + 1)

      // Update argument scores display
      if (data.userMessage.argumentScores) {
        setLastArgumentScores(data.userMessage.argumentScores)
        setShowStrengthMeter(true)
      }
      // Update adaptive difficulty indicator
      if (data.adaptiveDifficulty && data.adaptiveDifficulty !== currentDebate.difficulty) {
        setAdaptiveDifficulty(data.adaptiveDifficulty)
        toast(`Difficulty adjusted to ${data.adaptiveDifficulty}`, { icon: '🎯', duration: 3000 })
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send message')
      const { messages: cur } = useDebateStore.getState()
      setMessages(cur.filter(m => m.id !== tempId))
    } finally {
      setTyping(false)
    }
  }

  const endDebate = async () => {
    if (!currentDebate) return
    setLoading(true)
    try {
      const data = await debateService.endDebate(currentDebate.id)
      setSummary(data.summary)
      setShowSummary(true)
    } catch {
      toast.error('Failed to end debate')
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Rapid fire time up → auto-end
  useEffect(() => {
    if (debateMode === 'rapid_fire' && rapidFireLeft === 0 && currentDebate) {
      toast('Time up! Ending rapid fire debate.', { icon: '⏱' })
      endDebate()
    }
  }, [rapidFireLeft])

  // ── Summary screen ───────────────────────────────────────────
  if (showSummary && summary) {
    return (
      <DebateSummaryScreen
        summary={summary}
        onNewDebate={() => { clearDebate(); setSetupMode(true); setShowSummary(false); setSummary(null) }}
        onDashboard={() => navigate('/dashboard')}
      />
    )
  }

  // ── Setup screen ─────────────────────────────────────────────
  if (setupMode) {
    return (
      <div className="min-h-screen pastel-canvas flex items-center justify-center relative overflow-hidden px-4 py-12">
        <GradientOrbs />
        <div className="absolute inset-0 bg-grid opacity-30" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-2xl"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0] flex items-center justify-center mx-auto mb-4 shadow-glow-blue">
              <Brain className="w-8 h-8 text-ink" />
            </div>
            <h1 className="text-3xl font-display font-black text-ink mb-2">Start a Debate</h1>
            <p className="text-ink-secondary">Configure your session with Aria</p>
          </div>

          <div className="glass-card p-8 rounded-3xl border border-[#CFD8E3] space-y-6">
            {/* Topic */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-2">Debate Topic *</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Social media does more harm than good"
                className="w-full h-20 pastel-input rounded-xl px-4 py-3 text-ink placeholder-[#9C92B6] text-sm resize-none outline-none focus:border-[#8EA4BF] transition-all"
              />
            </div>

            {/* Position */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-2">Your Position <span className="text-ink-muted font-normal">(optional)</span></label>
              <input
                value={userPosition}
                onChange={(e) => setUserPosition(e.target.value)}
                placeholder="e.g., I argue that social media is harmful..."
                className="w-full pastel-input rounded-xl px-4 py-3 text-ink placeholder-[#9C92B6] text-sm outline-none focus:border-[#8EA4BF] transition-all"
              />
            </div>

            {/* Debate Mode */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-3">Debate Mode</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'classic',           label: 'Classic',           icon: <MessageSquare className="w-4 h-4" />, desc: 'Standard debate' },
                  { id: 'cross_examination', label: 'Cross-Examination', icon: <HelpCircle className="w-4 h-4" />, desc: 'Deep questioning' },
                  { id: 'rapid_fire',        label: 'Rapid Fire',        icon: <Zap className="w-4 h-4" />, desc: '60s per round' },
                ].map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setDebateMode(m.id as any)}
                    className={`p-3 rounded-xl border text-left transition-all ${debateMode === m.id ? 'border-[#8EA4BF] bg-[#EBF0F5]' : 'border-[#CFD8E3] hover:bg-[#EFF2F6]'}`}
                  >
                    <div className={`mb-1 ${debateMode === m.id ? 'text-[#556C8C]' : 'text-ink-muted'}`}>{m.icon}</div>
                    <div className="text-ink text-xs font-semibold">{m.label}</div>
                    <div className="text-ink-muted text-xs">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-3">Difficulty</label>
              <div className="grid grid-cols-4 gap-2">
                {['beginner', 'intermediate', 'advanced', 'expert'].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-all border ${difficulty === d ? 'border-[#8EA4BF] bg-[#E6ECF3] text-ink' : 'border-[#CFD8E3] text-ink-secondary hover:text-ink'}`}
                    style={difficulty === d ? { color: DIFFICULTY_COLORS[d as keyof typeof DIFFICULTY_COLORS] } : {}}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Personality */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-3">AI Personality</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AI_PERSONALITIES.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setAiPersonality(p.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${aiPersonality === p.id ? 'border-[#8EA4BF] bg-[#E6ECF3]' : 'border-[#CFD8E3] hover:bg-[#EFF2F6]'}`}
                  >
                    <span className="text-xl">{p.icon}</span>
                    <div>
                      <div className="text-ink text-sm font-semibold">{p.name}</div>
                      <div className="text-ink-muted text-xs">{p.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={startDebate}
              disabled={isLoading || !topic.trim()}
              className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm disabled:opacity-50 text-ink font-bold rounded-xl transition-all shadow-glow-blue text-lg"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Brain className="w-5 h-5" />Begin Debate</>}
            </button>
            <button
              onClick={() => navigate(`/voice-debate${topic.trim() ? `?topic=${encodeURIComponent(topic)}` : ''}`)}
              className="w-full flex items-center justify-center gap-2 py-3 glass border border-[#CFD8E3] hover:border-[#8EA4BF] text-ink-secondary hover:text-ink font-semibold rounded-xl transition-all text-sm"
            >
              🎤 Switch to Voice Debate
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // ── Active debate ────────────────────────────────────────────
  return (
    <div className="min-h-screen pastel-canvas flex flex-col relative overflow-hidden">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-25 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 glass-dark border-b border-[#D4DCE6] px-4 py-3 pt-16">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="text-ink-secondary hover:text-ink transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="text-ink font-semibold text-sm truncate max-w-xs">{currentDebate?.topic}</div>
              <div className="flex items-center gap-2 text-xs text-ink-muted flex-wrap">
                <span className="capitalize" style={{ color: DIFFICULTY_COLORS[(adaptiveDifficulty || currentDebate?.difficulty) as keyof typeof DIFFICULTY_COLORS] || '#675D82' }}>
                  {adaptiveDifficulty || currentDebate?.difficulty}
                </span>
                {adaptiveDifficulty && adaptiveDifficulty !== currentDebate?.difficulty && (
                  <span className="text-warning text-xs">(adaptive)</span>
                )}
                <span>·</span>
                <span className="capitalize">{currentDebate?.debateMode?.replace('_', ' ') || 'classic'}</span>
                <span>·</span>
                <span>Turn {turnCount}</span>
                <span>·</span>
                <div className={`w-1.5 h-1.5 rounded-full ${isPaused ? 'bg-warning' : 'bg-success'} animate-pulse`} />
                <span>{isPaused ? 'Paused' : 'Live'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Rapid fire timer */}
            {debateMode === 'rapid_fire' && currentDebate && (
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg ${rapidFireLeft <= 10 ? 'text-error bg-[#F5EAEC] border border-[#DFC4C8]' : 'text-warning bg-[#F5EFE4] border border-[#E1D4BD]'}`}>
                <Clock className="w-3 h-3" />
                {String(Math.floor(rapidFireLeft / 60)).padStart(2, '0')}:{String(rapidFireLeft % 60).padStart(2, '0')}
              </div>
            )}
            <button onClick={() => setIsPaused(!isPaused)}
              className="glass p-2 rounded-lg text-ink-secondary hover:text-ink transition-all border border-[#CFD8E3]">
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button onClick={endDebate} disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#F5EAEC] hover:bg-[#EBDCDE] text-error rounded-lg text-xs font-semibold transition-all border border-[#DFC4C8]">
              {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Square className="w-3 h-3" />}
              End
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          {messages.length === 0 && (
            <div className="text-center py-20 text-ink-soft">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Starting debate...</p>
            </div>
          )}
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} onFallacyClick={setActiveFallacy} />
          ))}
          {isTyping && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start mb-4">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0] flex items-center justify-center">
                  <Brain className="w-3 h-3 text-ink" />
                </div>
              </div>
              <div className="glass rounded-2xl rounded-tl-sm border border-[#CFD8E3] px-4 py-3 ml-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Fallacy Panel */}
      <AnimatePresence>
        {activeFallacy && (
          <FallacyPanel fallacy={activeFallacy} onClose={() => setActiveFallacy(null)} />
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="relative z-10 glass-dark border-t border-[#D4DCE6] px-4 py-4">
        <div className="max-w-4xl mx-auto">
          {/* Argument Strength Meter */}
          <AnimatePresence>
            {showStrengthMeter && lastArgumentScores && (
              <ArgumentStrengthMeter scores={lastArgumentScores} />
            )}
          </AnimatePresence>

          {isPaused && (
            <div className="text-center text-warning text-sm mb-3 flex items-center justify-center gap-2">
              <Pause className="w-4 h-4" /> Debate paused
            </div>
          )}

          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  isPaused ? 'Debate is paused...' :
                  debateMode === 'cross_examination' ? 'Respond to Aria\'s questions...' :
                  debateMode === 'rapid_fire' ? 'Quick! Type your argument...' :
                  'Type your argument... (Enter to send)'
                }
                disabled={isPaused || isTyping}
                rows={2}
                className="w-full pastel-input rounded-xl px-4 py-3 text-ink placeholder-[#9C92B6] text-sm resize-none outline-none focus:border-[#8EA4BF] transition-all disabled:opacity-50"
              />
              <div className="absolute bottom-2 right-3 text-xs text-ink-soft">{inputText.length}/1000</div>
            </div>
            <button
              onClick={sendMessage}
              disabled={!inputText.trim() || isPaused || isTyping}
              className="w-11 h-11 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm disabled:opacity-40 rounded-xl flex items-center justify-center transition-all shadow-glow-sm"
            >
              {isTyping ? <Loader2 className="w-4 h-4 text-ink animate-spin" /> : <Send className="w-4 h-4 text-ink" />}
            </button>
          </div>

          <div className="flex items-center justify-between mt-2 text-xs text-ink-soft">
            <span>Fallacies: <span className="text-warning font-semibold">{messages.filter(m => m.hasFallacy).length}</span></span>
            {lastArgumentScores && (
              <span className="flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Last score: <span className={`font-semibold ml-1 ${lastArgumentScores.overall >= 70 ? 'text-success' : lastArgumentScores.overall >= 50 ? 'text-warning' : 'text-error'}`}>
                  {lastArgumentScores.overall}%
                </span>
              </span>
            )}
            <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-warning" /> Aria AI</span>
          </div>
        </div>
      </div>
    </div>
  )
}
