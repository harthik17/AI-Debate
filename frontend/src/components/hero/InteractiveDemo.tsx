/**
 * Live Fallacy Analysis Demo (landing page)
 * Submits text to `POST /api/fallacies/analyze` and loads sample prompts
 * directly from `GET /api/fallacies/library`.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Zap, AlertTriangle, CheckCircle, Loader2, Brain, ArrowRight } from 'lucide-react'
import { fallacyService } from '../../services/fallacy.service'
import { FALLACY_COLORS } from '../../constants'
import SectionReveal from '../common/SectionReveal'
import type { FallacyLibraryItem } from '../../types'

export default function InteractiveDemo() {
  const [input, setInput] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { data: libraryData } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })
  const samplePrompts: string[] = (libraryData?.fallacies || [])
    .slice(0, 5)
    .map((f: FallacyLibraryItem) => f.example.replace(/^"|"$/g, ''))

  const analyze = async (text?: string) => {
    const textToAnalyze = text || input
    if (!textToAnalyze.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const data = await fallacyService.analyze(textToAnalyze)
      setResult(data.analysis)
      if (text) setInput(text)
    } catch (err: any) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#4F7D70'
    if (score >= 60) return '#997744'
    return '#9B5F69'
  }

  return (
    <section id="demo" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#EBF0F5]/65 to-transparent" />
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-6">
            <Zap className="w-3.5 h-3.5 text-primary-500" />
            Live Analysis Terminal
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-ink mb-4">
            Try it <span className="gradient-text">right now</span>
          </h2>
          <p className="text-ink-secondary text-lg max-w-2xl mx-auto">
            Type any argument and watch our backend AI detect logical fallacies, score your reasoning, and provide feedback.
          </p>
        </SectionReveal>

        <SectionReveal delay={0.15}>
          <div className="glass-card hud-frame p-8 rounded-2xl border border-[#C7D3E1]">
            {/* Input */}
            <div className="mb-6">
              <label className="block hud-label text-ink-secondary mb-3">
                Argument Input Vector
              </label>
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type an argument to analyze..."
                  className="w-full h-28 pastel-input rounded-xl px-4 py-3 text-sm resize-none outline-none transition-all"
                  onKeyDown={(e) => { if (e.key === 'Enter' && e.ctrlKey) analyze() }}
                />
                <div className="absolute bottom-3 right-3 font-mono text-[11px] text-ink-soft">{input.length}/500</div>
              </div>
            </div>

            {/* Live sample prompts from API */}
            {samplePrompts.length > 0 && (
              <div className="mb-6">
                <p className="hud-label text-ink-muted mb-3">Sample Prompts (from API)</p>
                <div className="flex flex-wrap gap-2">
                  {samplePrompts.map((ex) => (
                    <button
                      key={ex}
                      onClick={() => analyze(ex)}
                      className="text-xs px-3 py-1.5 bg-[#EFF2F7] hover:bg-[#E2E8F0] rounded-lg text-ink-secondary hover:text-ink transition-all border border-[#D4DCE6] text-left"
                    >
                      "{ex.length > 44 ? `${ex.substring(0, 44)}...` : ex}"
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Analyze button */}
            <button
              onClick={() => analyze()}
              disabled={loading || !input.trim()}
              className="w-full flex items-center justify-center gap-3 py-4 btn-primary disabled:opacity-50 disabled:cursor-not-allowed rounded-xl text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing with AI...
                </>
              ) : (
                <>
                  <Brain className="w-5 h-5" />
                  Analyze Argument
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 bg-[#F5EAEC] border border-[#DFC4C8] rounded-xl text-error text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Results */}
            <AnimatePresence>
              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.4 }}
                  className="mt-8 space-y-6"
                >
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { label: 'Confidence', value: result.confidenceScore, icon: '🎯', bg: '#EDF2F7' },
                      { label: 'Fallacies', value: result.fallacies?.length || 0, icon: '⚠️', isCount: true, bg: '#F5EFE4' },
                      { label: 'Logic Quality', value: result.hasFallacy ? 45 : 88, icon: '🧠', bg: '#EBF2F0' },
                    ].map(({ label, value, icon, isCount, bg }) => (
                      <div key={label} className="rounded-xl p-4 text-center border border-[#D4DCE6]" style={{ background: bg }}>
                        <div className="text-xl mb-1">{icon}</div>
                        <div className="text-2xl font-mono font-bold mb-1"
                          style={{ color: isCount ? (value > 0 ? '#9B5F69' : '#4F7D70') : getScoreColor(value as number) }}>
                          {isCount ? value : `${value}%`}
                        </div>
                        <div className="hud-label text-ink-muted">{label}</div>
                      </div>
                    ))}
                  </div>

                  {result.hasFallacy && result.fallacies?.length > 0 ? (
                    <div>
                      <h4 className="text-ink font-display font-semibold mb-3 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-warning" />
                        Detected Fallacies
                      </h4>
                      <div className="space-y-3">
                        {result.fallacies.map((f: any, i: number) => {
                          const color = FALLACY_COLORS[f.type] || '#997744'
                          return (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: -16 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.08 }}
                              className="p-4 rounded-xl border bg-white/90"
                              style={{ borderColor: `${color}45` }}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <span className="font-semibold text-sm" style={{ color }}>
                                  {f.name}
                                </span>
                                <span className="hud-label px-2 py-0.5 rounded-md font-medium"
                                  style={{ background: `${color}15`, color }}>
                                  {Math.round((f.confidence || 0.8) * 100)}%
                                </span>
                              </div>
                              <p className="text-ink-secondary text-xs">{f.description}</p>
                              {f.highlightedText && (
                                <div className="mt-2 text-xs text-ink-muted">
                                  Detected in: <span className="text-warning italic">"{f.highlightedText}"</span>
                                </div>
                              )}
                            </motion.div>
                          )
                        })}
                      </div>
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-3 p-4 bg-[#EBF2F0] border border-[#C2D6D0] rounded-xl"
                    >
                      <CheckCircle className="w-5 h-5 text-success" />
                      <div>
                        <div className="text-success font-semibold text-sm">No fallacies detected!</div>
                        <div className="text-ink-secondary text-xs">Your argument appears logically sound.</div>
                      </div>
                    </motion.div>
                  )}

                  {result.aiExplanation && (
                    <div className="p-4 bg-[#EEF2F7] rounded-xl border border-[#CBD6E4]">
                      <div className="flex items-center gap-2 mb-3">
                        <Brain className="w-4 h-4 text-primary-500" />
                        <span className="hud-label text-primary-800 font-semibold">AI Coach Feedback</span>
                      </div>
                      <p className="text-ink text-sm leading-relaxed">{result.aiExplanation}</p>
                    </div>
                  )}

                  <div className="p-4 bg-[#EBF2F0] rounded-xl border border-[#C9DBD5]">
                    <p className="text-ink text-sm">{result.recommendation}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </SectionReveal>
      </div>
    </section>
  )
}
