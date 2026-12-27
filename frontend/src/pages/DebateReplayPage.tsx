import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, ArrowLeft, AlertTriangle, CheckCircle, Clock, BarChart2, Play } from 'lucide-react'
import { debateService } from '../services/debate.service'
import GradientOrbs from '../components/animations/GradientOrbs'
import type { ReplayEntry } from '../types'

export default function DebateReplayPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [selected, setSelected] = useState<ReplayEntry | null>(null)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['debate-replay', id],
    queryFn: () => debateService.getDebate(id!),
    enabled: !!id,
  })

  const debate   = data?.debate
  const timeline: ReplayEntry[] = data?.replayTimeline || []

  if (isLoading) {
    return (
      <div className="min-h-screen pastel-canvas flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#CFD8E3] border-t-[#6F86A6] animate-spin" />
      </div>
    )
  }

  if (isError || !debate) {
    return (
      <div className="min-h-screen pastel-canvas flex items-center justify-center text-center px-4">
        <div>
          <div className="text-5xl mb-4">⚠️</div>
          <p className="text-ink-secondary mb-4">Debate not found</p>
          <button onClick={() => navigate(-1)} className="px-5 py-2 btn-primary rounded-xl text-sm">Go Back</button>
        </div>
      </div>
    )
  }

  const totalFallacies = timeline.filter(e => e.hasFallacy).length
  const avgLogic = timeline.filter(e => e.sender === 'user' && e.logicScore).reduce((s, e) => s + (e.logicScore || 0), 0) / Math.max(1, timeline.filter(e => e.sender === 'user' && e.logicScore).length)

  return (
    <div className="min-h-screen pastel-canvas relative overflow-hidden">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="text-ink-secondary hover:text-ink transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-ink font-black text-xl">Debate Replay</h1>
            <p className="text-ink-secondary text-sm truncate max-w-lg">{debate.topic}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Result',    value: debate.winner === 'user' ? '🏆 Win' : debate.winner === 'draw' ? '🤝 Draw' : '📚 Loss', color: '#997744', bg: '#F5EFE4' },
            { label: 'Score',     value: `${debate.finalScore || 0}%`, color: '#587192', bg: '#EDF3FF' },
            { label: 'Fallacies', value: totalFallacies, color: '#9B5F69', bg: '#F5EAEC' },
            { label: 'Avg Logic', value: `${Math.round(avgLogic) || 0}%`, color: '#4F7D70', bg: '#E8F0ED' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className="p-4 rounded-2xl border border-[#CFD8E3] text-center shadow-card" style={{ background: bg }}>
              <div className="font-black text-lg" style={{ color }}>{value}</div>
              <div className="text-ink-muted text-xs">{label}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <h3 className="text-ink font-bold text-sm mb-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary-500" /> Timeline
            </h3>
            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
              {timeline.map((entry) => (
                <button
                  key={entry.id}
                  onClick={() => setSelected(selected?.id === entry.id ? null : entry)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                    selected?.id === entry.id
                      ? 'border-[#8EA4BF] bg-[#E6ECF3]'
                      : 'border-[#D4DCE6] bg-white/75 hover:border-[#BAC8DA]'
                  }`}
                >
                  {/* Turn icon */}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    entry.sender === 'user' ? 'bg-[#E6ECF3] border border-[#BAC8DA]' : 'bg-[#EAF5FF] border border-[#DCE5F0]'
                  }`}>
                    {entry.sender === 'ai' ? <Brain className="w-3 h-3 text-[#4D6585]" /> : <span className="text-[#3C506B] text-xs font-bold">U</span>}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink capitalize">{entry.sender === 'ai' ? 'Aria' : 'You'}</span>
                      <span className="text-xs text-ink-soft">{entry.timestamp}</span>
                    </div>
                    <p className="text-ink-muted text-xs truncate">{entry.content.slice(0, 60)}...</p>
                    <div className="flex items-center gap-2 mt-1">
                      {entry.hasFallacy && (
                        <span className="text-xs text-error flex items-center gap-0.5">
                          <AlertTriangle className="w-2.5 h-2.5" /> Fallacy
                        </span>
                      )}
                      {entry.logicScore && (
                        <span className="text-xs text-[#4C6585] font-medium">Logic: {entry.logicScore}%</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Message Detail */}
          <div className="lg:col-span-3">
            <h3 className="text-ink font-bold text-sm mb-3 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary-500" /> Message Analysis
            </h3>
            <AnimatePresence mode="wait">
              {selected ? (
                <motion.div
                  key={selected.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card p-6 rounded-2xl border border-[#CFD8E3] space-y-4"
                >
                  {/* Speaker + time */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${selected.sender === 'user' ? 'bg-[#E6ECF3] text-[#3C506B]' : 'bg-[#EAF5FF] text-[#4D6585]'}`}>
                        {selected.sender === 'ai' ? 'Aria' : 'You'}
                      </div>
                      <span className="text-ink-muted text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {selected.timestamp}
                      </span>
                    </div>
                    <span className="text-ink-muted text-xs">Turn {selected.turnNumber}</span>
                  </div>

                  {/* Message content */}
                  <div className={`p-4 rounded-xl border text-sm text-ink leading-relaxed ${
                    selected.sender === 'user' ? 'border-[#C4D0DF] bg-[#F0F3F7]' : 'border-[#CBD6E4] bg-[#F2F8FF]'
                  }`}>
                    {selected.content}
                  </div>

                  {/* Scores */}
                  {selected.logicScore && (
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Logic Score',      value: selected.logicScore,           color: '#587192' },
                        { label: 'Confidence Score', value: selected.confidenceScore || 0, color: '#6D6F94' },
                      ].map(({ label, value, color }) => (
                        <div key={label} className="bg-white/80 rounded-xl p-3 border border-[#DCE3EC]">
                          <div className="flex justify-between mb-1">
                            <span className="text-ink-muted text-xs">{label}</span>
                            <span className="text-xs font-bold" style={{ color }}>{value}%</span>
                          </div>
                          <div className="h-1.5 bg-[#E6ECF3] rounded-full overflow-hidden">
                            <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Fallacies */}
                  {selected.hasFallacy && selected.fallacies?.length > 0 && (
                    <div>
                      <div className="text-error text-xs font-semibold mb-2 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> Detected Fallacies
                      </div>
                      <div className="space-y-2">
                        {selected.fallacies.map((f, i) => (
                          <div key={i} className="bg-white/85 rounded-xl p-3 border"
                            style={{ borderColor: `${f.color}45` }}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-bold" style={{ color: f.color }}>{f.name}</span>
                              <span className="text-xs text-ink-muted">{Math.round(f.confidence * 100)}% confidence</span>
                            </div>
                            <p className="text-ink-secondary text-xs">{f.description}</p>
                            {f.highlightedText && (
                              <p className="text-ink-muted text-xs mt-1 italic">"{f.highlightedText}"</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!selected.hasFallacy && selected.sender === 'user' && (
                    <div className="flex items-center gap-2 text-success text-xs font-medium">
                      <CheckCircle className="w-3.5 h-3.5" /> No fallacies detected in this argument
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-10 rounded-2xl border border-[#CFD8E3] text-center"
                >
                  <Play className="w-10 h-10 text-[#BAC8DA] mx-auto mb-3" />
                  <p className="text-ink-muted text-sm">Click any message in the timeline to see its analysis.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
