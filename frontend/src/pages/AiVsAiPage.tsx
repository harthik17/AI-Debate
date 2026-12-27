import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Swords, Loader2, Trophy, Play } from 'lucide-react'
import { debateService } from '../services/debate.service'
import { topicService } from '../services/topic.service'
import GradientOrbs from '../components/animations/GradientOrbs'
import toast from 'react-hot-toast'

interface Round {
  speaker: string
  type: string
  content: string
}

interface Judgment {
  winner: string
  logicScore: Record<string, number>
  evidenceScore: Record<string, number>
  persuasionScore: Record<string, number>
  rebuttalScore: Record<string, number>
  explanation: string
}

interface AIDebate {
  topic: string
  proAI: string
  conAI: string
  rounds: Round[]
  judgment: Judgment
}

export default function AiVsAiPage() {
  const [topic, setTopic]         = useState('')
  const [loading, setLoading]     = useState(false)
  const [debate, setDebate]       = useState<AIDebate | null>(null)
  const [visibleIdx, setVisibleIdx] = useState(0)
  const [playing, setPlaying]     = useState(false)

  const { data: topicsData } = useQuery({
    queryKey: ['topics'],
    queryFn: () => topicService.getTopics(),
  })
  const sampleTopics = (topicsData?.topics || []).slice(0, 5).map((t) => t.title)

  const generate = async () => {
    if (!topic.trim()) return toast.error('Enter a topic first')
    setLoading(true)
    setDebate(null)
    setVisibleIdx(0)
    try {
      const data = await debateService.aiVsAiDebate(topic)
      setDebate(data.debate)
    } catch {
      toast.error('Failed to generate debate. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const playDebate = async () => {
    if (!debate) return
    setPlaying(true)
    setVisibleIdx(0)
    for (let i = 0; i < debate.rounds.length; i++) {
      await new Promise(r => setTimeout(r, 1800))
      setVisibleIdx(i + 1)
    }
    setPlaying(false)
  }

  const typeColor: Record<string, { text: string; bg: string }> = {
    opening:  { text: '#587192', bg: '#EDF3FF' },
    rebuttal: { text: '#997744', bg: '#F5EFE4' },
    closing:  { text: '#4F7D70', bg: '#E8F0ED' },
  }

  return (
    <div className="min-h-screen pastel-canvas relative overflow-hidden">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] mb-4 shadow-glow-blue border border-[#C3D0E0]">
            <Swords className="w-7 h-7 text-ink" />
          </div>
          <h1 className="text-3xl font-display font-black text-ink mb-2">AI vs AI Debate</h1>
          <p className="text-ink-secondary">Watch two AI debaters argue a topic and see who wins.</p>
        </div>

        {/* Input */}
        <div className="glass-card p-6 rounded-2xl border border-[#CFD8E3] mb-6">
          <label className="block text-sm font-semibold text-ink mb-2">Debate Topic</label>
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generate()}
            placeholder="Enter any topic..."
            className="w-full pastel-input rounded-xl px-4 py-3 text-sm outline-none transition-all mb-4"
          />

          {sampleTopics.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {sampleTopics.map((t) => (
                <button key={t} onClick={() => setTopic(t)}
                  className="text-xs px-3 py-1.5 bg-pastel-lavender hover:bg-[#E2E8F0] rounded-full border border-[#CFD8E3] text-ink-secondary hover:text-ink transition-all">
                  {t.length > 40 ? t.slice(0, 40) + '...' : t}
                </button>
              ))}
            </div>
          )}

          <button onClick={generate} disabled={loading || !topic.trim()}
            className="w-full flex items-center justify-center gap-2 py-3 btn-primary disabled:opacity-50 rounded-xl">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating debate...</> : <><Swords className="w-4 h-4" /> Generate Debate</>}
          </button>
        </div>

        {/* Debate viewer */}
        <AnimatePresence>
          {debate && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              {/* Combatants */}
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex-1 bg-pastel-lavender/90 p-4 rounded-2xl border border-[#C4D0DF] text-center shadow-card">
                  <div className="text-2xl mb-1">🤖</div>
                  <div className="text-[#3C506B] font-bold">{debate.proAI}</div>
                  <div className="text-xs text-ink-muted">PRO</div>
                </div>
                <div className="text-2xl font-black text-ink-soft">VS</div>
                <div className="flex-1 bg-pastel-sky/90 p-4 rounded-2xl border border-[#CBD6E4] text-center shadow-card">
                  <div className="text-2xl mb-1">🤖</div>
                  <div className="text-[#4D6585] font-bold">{debate.conAI}</div>
                  <div className="text-xs text-ink-muted">ANTI</div>
                </div>
              </div>

              {/* Play button */}
              {visibleIdx === 0 && !playing && (
                <button onClick={playDebate}
                  className="w-full flex items-center justify-center gap-2 py-3 mb-4 btn-glass rounded-xl">
                  <Play className="w-4 h-4 text-primary-500" /> Play Debate
                </button>
              )}

              {/* Rounds */}
              <div className="space-y-3 mb-6">
                {debate.rounds.slice(0, visibleIdx).map((round, i) => {
                  const isPro = round.speaker === debate.proAI
                  const tc = typeColor[round.type] || { text: '#6D6F94', bg: '#EBF0F5' }
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: isPro ? -20 : 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4 }}
                      className={`flex ${isPro ? 'justify-start' : 'justify-end'}`}
                    >
                      <div className={`max-w-[80%] p-4 rounded-2xl border shadow-card ${isPro ? 'bg-pastel-lavender/90 border-[#C4D0DF] rounded-tl-sm' : 'bg-pastel-sky/90 border-[#CBD6E4] rounded-tr-sm'}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`text-xs font-bold ${isPro ? 'text-[#3C506B]' : 'text-[#4D6585]'}`}>
                            {round.speaker}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full capitalize font-semibold"
                            style={{ background: tc.bg, color: tc.text }}>
                            {round.type}
                          </span>
                        </div>
                        <p className="text-ink text-sm leading-relaxed">{round.content}</p>
                      </div>
                    </motion.div>
                  )
                })}

                {playing && visibleIdx < debate.rounds.length && (
                  <div className="flex justify-center py-2">
                    <div className="flex gap-1.5">
                      {['#BAC8DA', '#A4AEC0', '#9FB4CC'].map((c, i) => (
                        <div key={i} className="w-2.5 h-2.5 rounded-full animate-bounce" style={{ backgroundColor: c, animationDelay: `${i * 0.15}s` }} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Judgment */}
              {visibleIdx >= debate.rounds.length && debate.judgment && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-[#F7F3EC]/95 p-6 rounded-2xl border border-[#E1D4BD] shadow-card">
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-warning" />
                    <h3 className="text-ink font-bold">Judgment</h3>
                  </div>

                  <div className={`text-center mb-4 py-3 rounded-xl font-black text-xl bg-white/75 border border-[#E2D6C0] ${debate.judgment.winner === 'draw' ? 'text-ink-secondary' : 'text-warning'}`}>
                    {debate.judgment.winner === 'draw' ? '🤝 Draw' : `🏆 ${debate.judgment.winner} wins!`}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {[
                      { label: 'Logic',      key: 'logicScore' },
                      { label: 'Evidence',   key: 'evidenceScore' },
                      { label: 'Persuasion', key: 'persuasionScore' },
                      { label: 'Rebuttal',   key: 'rebuttalScore' },
                    ].map(({ label, key }) => {
                      const scores = debate.judgment[key as keyof Judgment] as Record<string, number>
                      return (
                        <div key={key} className="bg-white/80 rounded-xl p-3 border border-[#DCE3EC]">
                          <div className="text-ink-muted text-xs mb-2">{label}</div>
                          <div className="flex justify-between text-sm">
                            <span className="text-[#3C506B] font-bold">{debate.proAI}: {scores?.[debate.proAI] || 0}</span>
                            <span className="text-[#4D6585] font-bold">{debate.conAI}: {scores?.[debate.conAI] || 0}</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <p className="text-ink text-sm leading-relaxed">{debate.judgment.explanation}</p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
