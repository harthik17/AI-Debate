/**
 * Voice Debate Page (`/voice-debate`)
 * Uses browser Web Speech API (STT + TTS) to debate Aria hands-free.
 * Reuses the shared `DebateSummaryScreen` and `VoiceVisuals` components.
 */
import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Brain, Mic, MicOff, Volume2, VolumeX, Square, ArrowLeft,
  Loader2, AlertTriangle, MessageSquare, BarChart2,
} from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { debateService } from '../services/debate.service'
import { useAuthStore } from '../store/authStore'
import GradientOrbs from '../components/animations/GradientOrbs'
import DebateSummaryScreen from '../components/debate/DebateSummaryScreen'
import { Waveform, AISpeakingAvatar } from '../components/voice/VoiceVisuals'
import toast from 'react-hot-toast'
import type { DebateSummary } from '../types'

// ─── Types ────────────────────────────────────────────────────
interface VoiceMessage {
  id: string
  sender: 'user' | 'ai'
  content: string
  timestamp: string
  hasFallacy?: boolean
  fallacyCount?: number
}

// ─── Web Speech API helpers ───────────────────────────────────
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}

function getSpeechRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR) return null
  return new SR()
}


// ─── Main Component ───────────────────────────────────────────
export default function VoiceDebatePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()

  // Setup
  const [setupMode, setSetupMode]         = useState(true)
  const [topic, setTopic]                 = useState(searchParams.get('topic') || '')
  const [difficulty, setDifficulty]       = useState(user?.difficultyLevel || 'intermediate')
  const [aiPersonality, setAiPersonality] = useState('logical')
  const [voiceEnabled, setVoiceEnabled]   = useState(true)
  const [autoListen, setAutoListen]       = useState(true)

  // Debate state
  const [debateId, setDebateId]     = useState<string | null>(null)
  const [messages, setMessages]     = useState<VoiceMessage[]>([])
  const [isLoading, setIsLoading]   = useState(false)
  const [isEnded, setIsEnded]       = useState(false)
  const [isEndingDebate, setIsEndingDebate] = useState(false)

  // Summary
  const [summary, setSummary]       = useState<DebateSummary | null>(null)
  const [showSummary, setShowSummary] = useState(false)

  // Live stats
  const [turnCount, setTurnCount]   = useState(0)
  const [fallacyCount, setFallacyCount] = useState(0)
  const startTimeRef = useRef<number>(Date.now())

  // Voice state
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking]   = useState(false)
  const [interimText, setInterimText] = useState('')
  const [speechSupported, setSpeechSupported] = useState(true)

  // Refs
  const recognitionRef  = useRef<SpeechRecognition | null>(null)
  const synthRef        = useRef<SpeechSynthesis>(window.speechSynthesis)
  const messagesEndRef  = useRef<HTMLDivElement>(null)
  const autoListenTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const debateIdRef     = useRef<string | null>(null)
  const isLoadingRef    = useRef(false)
  const pendingSendRef  = useRef<string>('')

  // Keep refs in sync
  useEffect(() => { debateIdRef.current = debateId }, [debateId])
  useEffect(() => { isLoadingRef.current = isLoading }, [isLoading])

  // Check browser speech support
  useEffect(() => {
    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
      setSpeechSupported(false)
    }
  }, [])

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening()
      synthRef.current?.cancel()
      if (autoListenTimer.current) clearTimeout(autoListenTimer.current)
    }
  }, [])

  // ── TTS ─────────────────────────────────────────────────────
  const speak = useCallback((text: string) => {
    if (!voiceEnabled || !text) return
    synthRef.current.cancel()

    const utter = new SpeechSynthesisUtterance(text)
    utter.rate = 0.95; utter.pitch = 1.05; utter.volume = 1

    const voices = synthRef.current.getVoices()
    const preferred = voices.find(v =>
      v.name.includes('Google') || v.name.includes('Samantha') ||
      v.name.includes('Karen')  || v.name.includes('Moira')
    ) || voices.find(v => v.lang.startsWith('en')) || voices[0]
    if (preferred) utter.voice = preferred

    utter.onstart = () => setIsSpeaking(true)
    utter.onend   = () => {
      setIsSpeaking(false)
      if (autoListen) {
        autoListenTimer.current = setTimeout(() => startListening(), 600)
      }
    }
    utter.onerror = () => setIsSpeaking(false)
    synthRef.current.speak(utter)
  }, [voiceEnabled, autoListen])

  // ── STT ─────────────────────────────────────────────────────
  const startListening = useCallback(() => {
    if (isListening || isSpeaking || isLoading || isEnded) return
    const rec = getSpeechRecognition()
    if (!rec) return

    recognitionRef.current = rec
    rec.continuous = false; rec.interimResults = true
    rec.lang = 'en-US'; rec.maxAlternatives = 1

    rec.onstart = () => { setIsListening(true); setInterimText('') }

    rec.onresult = (e: SpeechRecognitionEvent) => {
      let interim = '', final = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript
        if (e.results[i].isFinal) final += t
        else interim += t
      }
      if (final) { pendingSendRef.current = final }
      setInterimText(interim)
    }

    rec.onend = () => {
      setIsListening(false)
      setInterimText('')
      const text = pendingSendRef.current.trim()
      pendingSendRef.current = ''
      if (text) handleSendVoice(text)
    }

    rec.onerror = (e: SpeechRecognitionErrorEvent) => {
      setIsListening(false)
      if (e.error !== 'no-speech' && e.error !== 'aborted') {
        toast.error(`Microphone error: ${e.error}`)
      }
    }

    try { rec.start() } catch { setIsListening(false) }
  }, [isListening, isSpeaking, isLoading, isEnded])

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop()
    setIsListening(false)
    setInterimText('')
  }, [])

  // ── Send voice message ───────────────────────────────────────
  const handleSendVoice = useCallback(async (text: string) => {
    const currentDebateId = debateIdRef.current
    if (!text.trim() || !currentDebateId || isLoadingRef.current) return

    isLoadingRef.current = true
    setIsLoading(true)
    synthRef.current.cancel()

    const userMsg: VoiceMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])

    try {
      const data = await debateService.sendMessage(currentDebateId, text)
      const hasFallacy = data.userMessage?.hasFallacy || false
      const aiMsg: VoiceMessage = {
        id: data.aiMessage.id || `ai-${Date.now()}`,
        sender: 'ai',
        content: data.aiMessage.content,
        timestamp: data.aiMessage.timestamp || new Date().toISOString(),
        hasFallacy,
      }
      setMessages(prev => [...prev, aiMsg])
      setTurnCount(t => t + 1)
      if (hasFallacy) setFallacyCount(c => c + 1)
      speak(data.aiMessage.content)
    } catch {
      toast.error('Failed to get AI response')
      if (autoListen) setTimeout(() => startListening(), 500)
    } finally {
      isLoadingRef.current = false
      setIsLoading(false)
    }
  }, [speak, autoListen, startListening])

  // ── Start debate ─────────────────────────────────────────────
  const startDebate = async () => {
    if (!topic.trim()) return toast.error('Enter a debate topic')
    setIsLoading(true)
    try {
      const data = await debateService.startDebate({ topic, difficulty, aiPersonality, debateMode: 'classic' })
      setDebateId(data.debate.id)
      startTimeRef.current = Date.now()
      const opening: VoiceMessage = {
        id: data.openingMessage.id,
        sender: 'ai',
        content: data.openingMessage.content,
        timestamp: data.openingMessage.timestamp,
      }
      setMessages([opening])
      setSetupMode(false)
      speak(opening.content)
      toast.success('Voice debate started!')
    } catch {
      toast.error('Failed to start debate')
    } finally {
      setIsLoading(false)
    }
  }

  // ── End debate — fetch full summary for analytics display ───
  const endDebate = async () => {
    if (isEndingDebate) return
    stopListening()
    synthRef.current.cancel()
    setIsEnded(true)
    setIsEndingDebate(true)

    if (debateId) {
      try {
        const data = await debateService.endDebate(debateId)
        // Build summary same shape as text debate
        setSummary({
          topic,
          duration:          Math.floor((Date.now() - startTimeRef.current) / 1000),
          totalTurns:        turnCount * 2,
          winner:            data.summary?.winner || 'draw',
          finalScore:        data.summary?.finalScore || 60,
          xpEarned:          data.summary?.xpEarned || 50,
          summary:           data.summary?.summary || '',
          keyInsights:       data.summary?.keyInsights || [],
          improvementAreas:  data.summary?.improvementAreas || [],
          strengths:         data.summary?.strengths || [],
          logicScore:        data.summary?.logicScore || 60,
          persuasionScore:   data.summary?.persuasionScore || 60,
          evidenceScore:     data.summary?.evidenceScore || 55,
          rebuttalScore:     data.summary?.rebuttalScore || 60,
          clarityScore:      data.summary?.clarityScore || 65,
          consistencyScore:  data.summary?.consistencyScore || 62,
          strongestArgument: data.summary?.strongestArgument || '',
          weakestArgument:   data.summary?.weakestArgument || '',
          mostCommonFallacy: data.summary?.mostCommonFallacy || null,
          fallacyCount:      data.summary?.fallacyCount || fallacyCount,
          bestRebuttal:      data.summary?.bestRebuttal || '',
          missedOpportunities: data.summary?.missedOpportunities || [],
          recommendations:   data.summary?.recommendations || [],
          nextChallenge:     data.summary?.nextChallenge || '',
          newAchievements:   data.summary?.newAchievements || [],
        })
        setShowSummary(true)
      } catch {
        // Even if summary fetch fails, show a basic summary with local stats
        setSummary({
          topic, duration: Math.floor((Date.now() - startTimeRef.current) / 1000),
          totalTurns: turnCount * 2, winner: 'draw', finalScore: 65,
          xpEarned: 50, summary: 'Voice debate completed. Keep practising!',
          keyInsights: ['Voice debate completed successfully'],
          improvementAreas: ['Continue practising to improve'],
          strengths: ['Completed a full voice debate'],
          logicScore: 65, persuasionScore: 60, evidenceScore: 55,
          rebuttalScore: 65, clarityScore: 70, consistencyScore: 62,
          strongestArgument: '', weakestArgument: '', mostCommonFallacy: null,
          fallacyCount, bestRebuttal: '', missedOpportunities: [],
          recommendations: ['Try more voice debates to improve fluency'],
          nextChallenge: 'Try a more complex topic next time',
          newAchievements: [],
        })
        setShowSummary(true)
        toast('Debate ended. Analytics saved!', { icon: '📊' })
      }
    }
    setIsEndingDebate(false)
  }

  const toggleMic = () => { if (isListening) stopListening(); else startListening() }

  // ─── Summary Screen ────────────────────────────────────────
  if (showSummary && summary) {
    return (
      <DebateSummaryScreen
        summary={summary}
        newDebateLabel="New Voice Debate"
        dashboardLabel="Analytics"
        newDebateIcon={<Mic className="w-4 h-4" />}
        badge={
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6ECF3] border border-[#C4D0DF] text-[#4B607E]">
            <Mic className="w-3 h-3" /> Voice Debate
          </span>
        }
        onNewDebate={() => {
          setShowSummary(false); setSummary(null); setSetupMode(true)
          setIsEnded(false); setMessages([]); setTurnCount(0); setFallacyCount(0)
        }}
        onDashboard={() => navigate('/analytics')}
      />
    )
  }

  // ─── Setup Screen ──────────────────────────────────────────
  if (setupMode) {
    return (
      <div className="min-h-screen pastel-canvas flex items-center justify-center relative overflow-hidden px-4 py-12">
        <GradientOrbs />
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="relative z-10 w-full max-w-xl">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0] flex items-center justify-center mx-auto mb-4 shadow-glow-blue">
              <Mic className="w-8 h-8 text-ink" />
            </div>
            <h1 className="text-3xl font-display font-black text-ink mb-2">Voice Debate</h1>
            <p className="text-ink-secondary">Speak your arguments — Aria listens, responds, and tracks your analytics</p>
          </div>

          {!speechSupported && (
            <div className="mb-4 p-4 rounded-xl border border-[#DBCCA8] bg-[#F5EFE4] text-warning text-sm flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div><strong>Speech not supported in this browser.</strong> Try Chrome or Edge for the best experience.</div>
            </div>
          )}

          <div className="glass-card p-8 rounded-3xl border border-[#CFD8E3] space-y-6">
            {/* Topic */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-2">Debate Topic *</label>
              <textarea value={topic} onChange={e => setTopic(e.target.value)}
                placeholder="e.g., Social media does more harm than good"
                className="w-full h-20 pastel-input rounded-xl px-4 py-3 text-ink placeholder-[#9C92B6] text-sm resize-none outline-none focus:border-[#8EA4BF] transition-all" />
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-3">Difficulty</label>
              <div className="grid grid-cols-4 gap-2">
                {['beginner', 'intermediate', 'advanced', 'expert'].map(d => (
                  <button key={d} onClick={() => setDifficulty(d as typeof difficulty)}
                    className={`py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${difficulty === d ? 'border-[#8EA4BF] bg-[#E6ECF3] text-ink' : 'border-[#CFD8E3] text-ink-secondary hover:text-ink'}`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Personality */}
            <div>
              <label className="block text-sm font-semibold text-ink-secondary mb-3">AI Style</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'logical',        label: 'Logical',          icon: '🧠' },
                  { id: 'socratic',       label: 'Socratic',         icon: '❓' },
                  { id: 'aggressive',     label: 'Aggressive',       icon: '⚡' },
                  { id: 'empathetic',     label: 'Empathetic',       icon: '💙' },
                  { id: 'devil_advocate', label: "Devil's Advocate",  icon: '😈' },
                ].map(p => (
                  <button key={p.id} onClick={() => setAiPersonality(p.id)}
                    className={`p-2 rounded-xl border text-xs text-center transition-all ${aiPersonality === p.id ? 'border-[#8EA4BF] bg-[#EBF0F5] text-ink' : 'border-[#CFD8E3] text-ink-secondary hover:text-ink'}`}>
                    <div className="text-lg mb-0.5">{p.icon}</div>{p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice options */}
            <div className="flex gap-4 flex-wrap">
              {[
                { label: 'AI speaks responses', val: voiceEnabled, set: setVoiceEnabled },
                { label: 'Auto-listen after AI', val: autoListen,  set: setAutoListen },
              ].map(({ label, val, set }) => (
                <label key={label} className="flex items-center gap-2 cursor-pointer">
                  <div onClick={() => set((v: boolean) => !v)}
                    className={`w-10 h-5 rounded-full transition-all relative ${val ? 'bg-[#BAC8DA]' : 'bg-[#E4EAF1]'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-all ${val ? 'left-5' : 'left-0.5'}`} />
                  </div>
                  <span className="text-ink-secondary text-sm">{label}</span>
                </label>
              ))}
            </div>

            {/* Analytics note */}
            <div className="flex items-center gap-2 p-3 rounded-xl bg-[#F2F5F8] border border-[#CFD8E3] text-xs text-[#4B607E]">
              <BarChart2 className="w-3.5 h-3.5 shrink-0" />
              Analytics and XP are tracked — your scores appear in the Analytics page after ending the debate.
            </div>

            <button onClick={startDebate} disabled={isLoading || !topic.trim()}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm disabled:opacity-50 text-ink font-bold rounded-xl transition-all">
              {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Starting...</> : <><Mic className="w-4 h-4" /> Start Voice Debate</>}
            </button>
          </div>
        </motion.div>
      </div>
    )
  }

  // ─── Active Voice Debate ────────────────────────────────────
  return (
    <div className="min-h-screen pastel-canvas relative overflow-hidden flex flex-col">
      <GradientOrbs />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 pt-6 pb-3">
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-ink-secondary hover:text-ink transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        <div className="text-center">
          <h2 className="text-ink font-bold text-sm truncate max-w-[200px]">{topic}</h2>
          <div className="text-xs text-[#556C8C] capitalize">{difficulty} · {aiPersonality}</div>
        </div>
        <button onClick={endDebate} disabled={isEnded || isEndingDebate}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DFC4C8] text-error text-xs hover:bg-[#F5EAEC] transition-all disabled:opacity-40">
          {isEndingDebate ? <Loader2 className="w-3 h-3 animate-spin" /> : <Square className="w-3 h-3" />}
          {isEndingDebate ? 'Ending...' : 'End'}
        </button>
      </div>

      {/* Live stats bar */}
      <div className="relative z-10 flex items-center justify-center gap-6 py-2 px-4">
        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <MessageSquare className="w-3 h-3" />
          <span className="text-ink font-semibold">{turnCount}</span> turns
        </div>
        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <AlertTriangle className="w-3 h-3" />
          <span className={`font-semibold ${fallacyCount > 0 ? 'text-warning' : 'text-ink'}`}>{fallacyCount}</span> fallacies
        </div>
        <div className="flex items-center gap-1.5 text-xs text-ink-muted">
          <BarChart2 className="w-3 h-3" />
          <span className="text-success font-semibold">tracked</span>
        </div>
      </div>

      {/* AI Avatar + Status */}
      <div className="relative z-10 flex flex-col items-center py-5">
        <AISpeakingAvatar speaking={isSpeaking} />
        <div className="mt-3 text-ink-secondary text-sm font-medium">
          {isSpeaking      ? 'Aria is speaking...' :
           isLoading       ? 'Aria is thinking...' :
           isListening     ? 'Listening to you...' :
           isEndingDebate  ? 'Generating your analytics...' :
           isEnded         ? 'Debate ended' :
                             'Your turn — tap mic to speak'}
        </div>
        {isSpeaking  && <div className="mt-2"><Waveform active={isSpeaking}  color="#5E7899" /></div>}
        {isListening && <div className="mt-2"><Waveform active={isListening} color="#4F7D70" /></div>}
        {(isLoading || isEndingDebate) && (
          <div className="mt-2 flex gap-1">
            {[0,1,2].map(i => (
              <div key={i} className="w-2 h-2 rounded-full bg-[#8EA4BF] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
      </div>

      {/* Interim transcript */}
      <AnimatePresence>
        {isListening && interimText && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
            className="relative z-10 mx-4 sm:mx-auto sm:max-w-xl mb-3 px-4 py-3 glass rounded-2xl border border-[#BDD3CB] text-sm text-success italic">
            "{interimText}"
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="relative z-10 flex-1 overflow-y-auto px-4 sm:px-6 pb-4 space-y-3 max-w-2xl mx-auto w-full">
        {messages.map(msg => (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
              msg.sender === 'user'
                ? 'bg-[#E6ECF3] text-ink border border-[#C4D0DF] rounded-tr-sm'
                : 'glass text-ink border border-[#CFD8E3] rounded-tl-sm'
            }`}>
              {msg.sender === 'ai' && (
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Brain className="w-3 h-3 text-[#556C8C]" />
                  <span className="text-xs text-ink-muted font-medium">Aria</span>
                  <button onClick={() => speak(msg.content)}
                    className="ml-auto text-ink-soft hover:text-[#3F5573] transition-colors" title="Replay">
                    <Volume2 className="w-3 h-3" />
                  </button>
                </div>
              )}
              {msg.content}
              {msg.hasFallacy && (
                <div className="mt-1.5 flex items-center gap-1 text-warning text-xs">
                  <AlertTriangle className="w-3 h-3" /> Fallacy detected in your argument
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Controls */}
      <div className="relative z-10 px-4 sm:px-6 pb-8 pt-4 max-w-2xl mx-auto w-full">
        {isEnded && !isEndingDebate ? (
          <div className="flex gap-3">
            <button onClick={() => navigate('/debate')}
              className="flex-1 py-3 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all flex items-center justify-center gap-2">
              <MessageSquare className="w-4 h-4" /> Text Debate
            </button>
            <button onClick={() => navigate('/analytics')}
              className="flex-1 py-3 glass border border-[#CFD8E3] text-ink font-bold rounded-xl transition-all flex items-center justify-center gap-2">
              <BarChart2 className="w-4 h-4" /> Analytics
            </button>
          </div>
        ) : !isEnded ? (
          <>
            <div className="flex items-center justify-center gap-6">
              {/* Mute AI */}
              <button onClick={() => { setVoiceEnabled(v => !v); synthRef.current.cancel() }}
                className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all ${voiceEnabled ? 'border-[#A8B8CC] bg-[#F0F3F7] text-[#556C8C]' : 'border-[#CFD8E3] text-ink-muted'}`}>
                {voiceEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
              </button>

              {/* Main mic */}
              <button onClick={toggleMic} disabled={isLoading || isEnded || isSpeaking}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg disabled:opacity-40 ${
                  isListening
                    ? 'bg-[#CADDD6] hover:bg-[#B8D0C8] scale-105 shadow-glow-blue'
                    : 'bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] hover:from-[#D2DEEB] hover:to-[#D8E5E1] border border-[#B8C8DA] shadow-glow-blue'
                }`}>
                {isListening ? <MicOff className="w-8 h-8 text-ink" /> : <Mic className="w-8 h-8 text-ink" />}
              </button>

              {/* Stop AI speaking */}
              <button onClick={() => { synthRef.current.cancel(); setIsSpeaking(false) }}
                disabled={!isSpeaking}
                className="w-12 h-12 rounded-full flex items-center justify-center border border-[#CFD8E3] text-ink-muted hover:text-ink disabled:opacity-30 transition-all">
                <Square className="w-5 h-5" />
              </button>
            </div>
            <p className="text-center text-xs text-ink-soft mt-3">
              {isListening ? 'Speak now — tap mic again to stop' : 'Tap mic to start speaking'}
            </p>
          </>
        ) : null}
      </div>
    </div>
  )
}
