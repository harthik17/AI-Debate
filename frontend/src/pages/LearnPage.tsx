/**
 * Learning Hub Page (`/learn`)
 * Tabs: Fallacy Library (inline), Flashcards, Quiz, and Quiz History.
 * Sub-sections live under `src/components/learn/`.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, Search, AlertTriangle, CheckCircle, Brain, Zap, X, Star, History } from 'lucide-react'
import { fallacyService } from '../services/fallacy.service'
import { FALLACY_COLORS } from '../constants'
import GradientOrbs from '../components/animations/GradientOrbs'
import SectionReveal from '../components/common/SectionReveal'
import FlashcardGrid from '../components/learn/FlashcardGrid'
import QuizSection from '../components/learn/QuizSection'
import QuizHistory from '../components/learn/QuizHistory'
import type { FallacyLibraryItem } from '../types'

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<'library' | 'flashcards' | 'quiz' | 'history'>('library')
  const [search, setSearch] = useState('')
  const [selectedFallacy, setSelectedFallacy] = useState<FallacyLibraryItem | null>(null)

  const { data: libraryData } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })

  const fallacies: FallacyLibraryItem[] = libraryData?.fallacies || []
  const filtered = fallacies.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.description.toLowerCase().includes(search.toLowerCase())
  )

  const TABS = [
    { id: 'library',    label: 'Fallacy Library', icon: BookOpen },
    { id: 'flashcards', label: 'Flashcards',       icon: Star     },
    { id: 'quiz',       label: 'Quiz',             icon: Brain    },
    { id: 'history',    label: 'History',          icon: History  },
  ]

  return (
    <div className="min-h-screen pastel-canvas relative overflow-hidden">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <SectionReveal className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-ink" />
            </div>
            <h1 className="text-3xl font-display font-black text-ink">Learning Hub</h1>
          </div>
          <p className="text-ink-secondary">Master logical fallacies, sharpen your reasoning, and become a better debater.</p>
        </SectionReveal>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 glass-card p-1 rounded-2xl border border-[#CFD8E3] w-fit">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === id ? 'bg-gradient-to-r from-[#DCE5F0] to-[#E3ECE9] text-ink shadow-glow-sm' : 'text-ink-secondary hover:text-ink'
              }`}>
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Library Tab */}
        {activeTab === 'library' && (
          <div>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted" />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fallacies..."
                className="w-full max-w-md pastel-input rounded-xl pl-11 pr-4 py-3 text-ink placeholder-[#9C92B6] text-sm outline-none focus:border-[#8EA4BF] transition-all"
              />
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((fallacy, i) => {
                const color = FALLACY_COLORS[fallacy.type] || '#6D6F94'
                return (
                <motion.div key={fallacy.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setSelectedFallacy(fallacy)}
                  className="glass-card p-5 rounded-2xl border border-[#CFD8E3] cursor-pointer card-hover"
                  style={{ borderColor: selectedFallacy?.type === fallacy.type ? `${color}70` : undefined }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ background: `${color}18` }}>
                      {fallacy.icon}
                    </div>
                    <div>
                      <h3 className="text-ink font-bold text-sm">{fallacy.name}</h3>
                      <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                        style={{ background: `${color}18`, color }}>
                        {fallacy.category}
                      </span>
                    </div>
                  </div>
                  <p className="text-ink-secondary text-xs leading-relaxed">{fallacy.shortDescription}</p>
                </motion.div>
                )
              })}
            </div>
          </div>
        )}

        {/* Flashcards Tab */}
        {activeTab === 'flashcards' && <FlashcardGrid />}

        {/* Quiz Tab */}
        {activeTab === 'quiz' && (
          <div className="max-w-2xl mx-auto">
            <div className="glass-card p-8 rounded-3xl border border-[#CFD8E3]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#E6ECF3] flex items-center justify-center">
                  <Brain className="w-5 h-5 text-[#556C8C]" />
                </div>
                <div>
                  <h2 className="text-ink font-bold">Knowledge Quiz</h2>
                  <p className="text-ink-muted text-xs">100+ questions · Randomised every attempt · Tracks your history</p>
                </div>
              </div>
              <QuizSection />
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="max-w-2xl mx-auto">
            <div className="glass-card p-8 rounded-3xl border border-[#CFD8E3]">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-[#EDF3FF] flex items-center justify-center">
                  <History className="w-5 h-5 text-[#587192]" />
                </div>
                <div>
                  <h2 className="text-ink font-bold">Quiz History</h2>
                  <p className="text-ink-muted text-xs">Your past attempts and performance over time</p>
                </div>
              </div>
              <QuizHistory />
            </div>
          </div>
        )}
      </div>

      {/* Fallacy Detail Modal */}
      <AnimatePresence>
        {selectedFallacy && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#CFD8E3]/55 backdrop-blur-sm"
            onClick={() => setSelectedFallacy(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg glass-dark rounded-3xl p-8 border shadow-glass"
              style={{ borderColor: `${FALLACY_COLORS[selectedFallacy.type] || '#6D6F94'}55` }}
            >
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: `${FALLACY_COLORS[selectedFallacy.type] || '#6D6F94'}18` }}>
                    {selectedFallacy.icon}
                  </div>
                  <div>
                    <h2 className="text-ink font-black text-xl">{selectedFallacy.name}</h2>
                    <span className="text-xs px-2 py-0.5 rounded-full capitalize"
                      style={{ background: `${FALLACY_COLORS[selectedFallacy.type] || '#6D6F94'}18`, color: FALLACY_COLORS[selectedFallacy.type] || '#6D6F94' }}>
                      {selectedFallacy.category}
                    </span>
                  </div>
                </div>
                <button onClick={() => setSelectedFallacy(null)} className="text-ink-muted hover:text-ink transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-ink-secondary leading-relaxed mb-6">{selectedFallacy.description}</p>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-error font-semibold mb-2">
                    <AlertTriangle className="w-3 h-3" /> Fallacious Example
                  </div>
                  <p className="text-ink-secondary text-sm italic bg-[#F5EAEC] border border-[#DFC4C8] rounded-xl p-4">
                    {selectedFallacy.example}
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-xs text-success font-semibold mb-2">
                    <CheckCircle className="w-3 h-3" /> Corrected Version
                  </div>
                  <p className="text-ink-secondary text-sm italic bg-[#E8F0ED] border border-[#C5D8D2] rounded-xl p-4">
                    {selectedFallacy.correctedExample}
                  </p>
                </div>
                {selectedFallacy.tips && (
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#556C8C] font-semibold mb-2">
                      <Zap className="w-3 h-3" /> Tips to Avoid
                    </div>
                    <ul className="space-y-1">
                      {selectedFallacy.tips.map((tip, i) => (
                        <li key={i} className="text-ink-secondary text-xs flex items-start gap-2">
                          <span className="text-[#556C8C] mt-0.5">•</span>{tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
