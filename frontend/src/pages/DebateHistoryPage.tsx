/**
 * Debate History Page (`/history`)
 * Lists paginated completed debates from `GET /api/debates/history` with replay links.
 */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, MessageSquare, Play, Plus, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { debateService } from '../services/debate.service'
import { DIFFICULTY_COLORS } from '../constants'
import GradientOrbs from '../components/animations/GradientOrbs'

export default function DebateHistoryPage() {
  const [page, setPage] = useState(1)
  const limit = 10

  const { data, isLoading, isError } = useQuery({
    queryKey: ['debate-history', page],
    queryFn: () => debateService.getHistory(page, limit),
  })

  const debates = data?.debates || []
  const totalPages = data?.pagination?.pages || 1

  return (
    <div className="min-h-screen pastel-canvas relative overflow-hidden">
      <GradientOrbs />
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-ink-secondary hover:text-ink transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-display font-bold text-ink">Debate History</h1>
              <p className="text-ink-secondary text-sm">Review and replay all of your past sessions.</p>
            </div>
          </div>
          <Link to="/debate" className="flex items-center gap-2 px-5 py-2.5 btn-primary rounded-xl text-sm">
            <Plus className="w-4 h-4" /> New Debate
          </Link>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-[#CFD8E3]">
          {isLoading ? (
            <div className="flex items-center justify-center py-14 text-ink-muted gap-2 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading debate history...
            </div>
          ) : isError ? (
            <div className="text-center py-14 text-error text-sm">
              Failed to load debate history from the backend.
            </div>
          ) : debates.length === 0 ? (
            <div className="text-center py-14">
              <MessageSquare className="w-10 h-10 text-[#BAC8DA] mx-auto mb-3" />
              <p className="text-ink-secondary text-sm mb-4">No completed debates yet.</p>
              <Link to="/debate" className="inline-flex items-center gap-2 px-5 py-2.5 btn-primary rounded-xl text-sm">
                <Plus className="w-4 h-4" /> Start Your First Debate
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {debates.map((debate: any, i: number) => (
                <motion.div
                  key={debate._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-4 p-4 bg-white/80 rounded-xl border border-[#DCE3EC] hover:border-[#B4C3D6] transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-pastel-lavender border border-[#CFD8E3] flex items-center justify-center text-lg shrink-0">
                    {debate.winner === 'user' ? '🏆' : debate.winner === 'draw' ? '🤝' : '📚'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-ink font-semibold text-sm truncate">{debate.topic}</div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted mt-0.5 flex-wrap">
                      <span>{new Date(debate.createdAt).toLocaleDateString()}</span>
                      <span>·</span>
                      <span>{debate.totalTurns || 0} turns</span>
                      <span>·</span>
                      <span className="capitalize font-medium" style={{ color: DIFFICULTY_COLORS[debate.difficulty as keyof typeof DIFFICULTY_COLORS] || '#737E90' }}>
                        {debate.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-ink font-mono font-bold text-sm">{debate.finalScore || 0}%</div>
                    <div className="text-xs text-success font-mono">+{debate.xpEarned || 0} XP</div>
                  </div>
                  <Link
                    to={`/replay/${debate._id}`}
                    className="w-9 h-9 rounded-lg bg-[#EDF2F7] border border-[#CFD8E3] flex items-center justify-center text-ink-secondary hover:text-[#3C506B] hover:border-[#9FB2C9] transition-all shrink-0"
                    title="Replay debate"
                  >
                    <Play className="w-4 h-4" />
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-6 pt-4 border-t border-[#E1E7EF]">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-glass px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <span className="hud-label text-ink-muted">Page {page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className="btn-glass px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 disabled:opacity-40"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
