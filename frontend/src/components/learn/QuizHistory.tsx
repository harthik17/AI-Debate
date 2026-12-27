/**
 * Displays past quiz attempts and summary accuracy/XP metrics.
 */
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Brain, Clock, RefreshCw, Target, Trophy, Zap } from 'lucide-react'
import { quizService } from '../../services/quiz.service'

// ─── Quiz History Screen ──────────────────────────────────────
export default function QuizHistory() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['quiz-history'],
    queryFn: quizService.getHistory,
    staleTime: 0,
    refetchOnMount: true,
  })

  const results = data?.results || []

  const formatDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  }

  const formatTime = (s: number) => {
    if (!s) return '—'
    const m = Math.floor(s / 60)
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
  }

  const accuracyColor = (pct: number) =>
    pct >= 80 ? '#4F7D70' : pct >= 60 ? '#997744' : '#9B5F69'

  const accuracyEmoji = (pct: number) =>
    pct >= 80 ? '🏆' : pct >= 60 ? '🎯' : '📚'

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="w-8 h-8 rounded-full border-2 border-[#C4D0DF] border-t-[#6F86A6] animate-spin" />
        <p className="text-ink-secondary text-sm">Loading history…</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-3">⚠️</div>
        <p className="text-ink-secondary text-sm mb-4">Failed to load quiz history.</p>
        <button onClick={() => refetch()}
          className="px-4 py-2 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink text-sm font-semibold rounded-xl transition-all">
          Try Again
        </button>
      </div>
    )
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">📋</div>
        <h3 className="text-ink font-bold text-lg mb-2">No quizzes yet</h3>
        <p className="text-ink-secondary text-sm">Complete your first quiz to see your history here.</p>
      </div>
    )
  }

  // Summary stats across all results
  const totalQuizzes   = results.length
  const avgAccuracy    = Math.round(results.reduce((s: number, r: any) => s + r.score, 0) / totalQuizzes)
  const totalXp        = results.reduce((s: number, r: any) => s + (r.xpEarned || 0), 0)
  const bestScore      = Math.max(...results.map((r: any) => r.score))

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Trophy,  label: 'Quizzes Taken',  value: totalQuizzes,       color: '#6D6F94' },
          { icon: Target,  label: 'Avg Accuracy',   value: `${avgAccuracy}%`,  color: avgAccuracy >= 60 ? '#4F7D70' : '#9B5F69' },
          { icon: Zap,     label: 'Total XP',        value: `+${totalXp}`,      color: '#997744' },
          { icon: Brain,   label: 'Best Score',      value: `${bestScore}%`,    color: '#5B7E8E' },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="glass-card rounded-2xl p-4 border border-[#CFD8E3] text-center">
            <Icon className="w-4 h-4 mx-auto mb-1.5" style={{ color }} />
            <div className="text-ink font-bold text-xl" style={{ color }}>{value}</div>
            <div className="text-ink-muted text-xs">{label}</div>
          </div>
        ))}
      </div>

      {/* History list */}
      <div className="space-y-3">
        <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider">Recent Attempts</p>
        {results.map((r: any, i: number) => (
          <motion.div
            key={r._id || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card rounded-2xl border border-[#CFD8E3] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              {/* Left: emoji + title */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="text-2xl shrink-0">{accuracyEmoji(r.score)}</div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-ink font-semibold text-sm capitalize">
                      {(r.quizType || 'quiz').replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#EFF2F6] text-ink-secondary capitalize border border-[#CFD8E3]">
                      {r.totalQuestions}Q
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 text-xs text-ink-muted">
                      <Clock className="w-3 h-3" />
                      {formatTime(r.timeSpent)}
                    </span>
                    <span className="text-xs text-ink-muted">
                      {formatDate(r.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: score */}
              <div className="text-right shrink-0">
                <div className="text-lg font-black" style={{ color: accuracyColor(r.score) }}>
                  {r.score}%
                </div>
                <div className="text-xs text-ink-muted">
                  {r.correctAnswers}/{r.totalQuestions} correct
                </div>
                {r.xpEarned > 0 && (
                  <div className="text-xs text-warning font-semibold mt-0.5">
                    +{r.xpEarned} XP
                  </div>
                )}
              </div>
            </div>

            {/* Accuracy bar */}
            <div className="mt-3 h-1.5 bg-[#EFF2F6] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${r.score}%`, background: accuracyColor(r.score) }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Refresh button */}
      <button onClick={() => refetch()}
        className="flex items-center gap-2 text-xs text-ink-muted hover:text-ink transition-colors mx-auto">
        <RefreshCw className="w-3.5 h-3.5" />
        Refresh
      </button>
    </div>
  )
}

