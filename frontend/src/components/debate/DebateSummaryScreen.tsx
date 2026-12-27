/**
 * Post-debate scorecard shared by both text (`DebatePage`) and voice (`VoiceDebatePage`).
 */
import type React from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, BarChart2, Brain, CheckCircle, Lightbulb, Swords, Target } from 'lucide-react'
import GradientOrbs from '../animations/GradientOrbs'
import type { DebateSummary } from '../../types'

// ─── Debate Summary Screen ─────────────────────────────────────
export default function DebateSummaryScreen({
  summary,
  onNewDebate,
  onDashboard,
  newDebateLabel = 'New Debate',
  dashboardLabel = 'Dashboard',
  newDebateIcon,
  badge,
}: {
  summary: DebateSummary
  onNewDebate: () => void
  onDashboard: () => void
  newDebateLabel?: string
  dashboardLabel?: string
  newDebateIcon?: React.ReactNode
  badge?: React.ReactNode
}) {
  const scores = [
    { label: 'Logic',       value: summary.logicScore,       color: '#5E7899' },
    { label: 'Persuasion',  value: summary.persuasionScore,  color: '#6D6F94' },
    { label: 'Evidence',    value: summary.evidenceScore,    color: '#4F7D70' },
    { label: 'Rebuttal',    value: summary.rebuttalScore,    color: '#997744' },
    { label: 'Clarity',     value: summary.clarityScore,     color: '#5B7E8E' },
    { label: 'Consistency', value: summary.consistencyScore, color: '#9C6D82' },
  ]

  const winIcon = summary.winner === 'user' ? '🏆' : summary.winner === 'draw' ? '🤝' : '📚'

  return (
    <div className="min-h-screen pastel-canvas flex items-center justify-center relative overflow-hidden px-4 py-8">
      <GradientOrbs />
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-2xl glass-card p-8 rounded-3xl border border-[#CFD8E3]"
      >
        {badge && <div className="flex justify-center mb-4">{badge}</div>}

        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">{winIcon}</div>
          <h2 className="text-3xl font-display font-black text-ink mb-1">Debate Complete</h2>
          <p className="text-ink-secondary text-sm">{summary.topic}</p>
          {summary.winner !== 'draw' && (
            <div className={`mt-2 inline-block px-3 py-1 rounded-full text-sm font-bold ${summary.winner === 'user' ? 'bg-[#E8F0ED] text-success' : 'bg-[#E6ECF3] text-[#556C8C]'}`}>
              {summary.winner === 'user' ? 'You won this debate!' : 'Aria won this one — great practice!'}
            </div>
          )}
        </div>

        {/* Score grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="glass rounded-xl p-3 text-center border border-[#CFD8E3]">
            <div className="text-2xl font-black text-[#556C8C]">{summary.finalScore}%</div>
            <div className="text-ink-muted text-xs">Overall</div>
          </div>
          <div className="glass rounded-xl p-3 text-center border border-[#CFD8E3]">
            <div className="text-2xl font-black text-warning">+{summary.xpEarned}</div>
            <div className="text-ink-muted text-xs">XP Earned</div>
          </div>
          <div className="glass rounded-xl p-3 text-center border border-[#CFD8E3]">
            <div className="text-2xl font-black text-ink-secondary">{summary.fallacyCount}</div>
            <div className="text-ink-muted text-xs">Fallacies</div>
          </div>
        </div>

        {/* Skill scores */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          {scores.map(({ label, value, color }) => (
            <div key={label} className="glass rounded-xl p-2.5 border border-[#DFE5EE]">
              <div className="flex justify-between items-center mb-1">
                <span className="text-ink-muted text-xs">{label}</span>
                <span className="text-xs font-bold" style={{ color }}>{value}</span>
              </div>
              <div className="h-1 bg-[#EFF2F6] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${value}%` }}
                  transition={{ duration: 0.8, delay: 0.1 }}
                  className="h-full rounded-full"
                  style={{ background: color }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Summary text */}
        {summary.summary && (
          <div className="glass rounded-xl p-4 mb-4 border border-[#CFD8E3]">
            <p className="text-ink-secondary text-sm leading-relaxed">{summary.summary}</p>
          </div>
        )}

        {/* Strongest / Weakest */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {summary.strongestArgument && (
            <div className="glass rounded-xl p-3 border border-[#C5D8D2]">
              <div className="text-success text-xs font-semibold mb-1 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Strongest Argument
              </div>
              <p className="text-ink-secondary text-xs leading-relaxed">{summary.strongestArgument}</p>
            </div>
          )}
          {summary.weakestArgument && (
            <div className="glass rounded-xl p-3 border border-[#DFC4C8]">
              <div className="text-error text-xs font-semibold mb-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Weakest Argument
              </div>
              <p className="text-ink-secondary text-xs leading-relaxed">{summary.weakestArgument}</p>
            </div>
          )}
        </div>

        {/* Key insights */}
        {summary.keyInsights?.length > 0 && (
          <div className="mb-4">
            <h4 className="text-ink font-semibold text-xs mb-2 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-warning" /> Key Insights
            </h4>
            <ul className="space-y-1">
              {summary.keyInsights.map((insight, i) => (
                <li key={i} className="text-ink-secondary text-xs flex items-start gap-2">
                  <span className="text-[#556C8C] mt-0.5 shrink-0">•</span>{insight}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recommendations */}
        {summary.recommendations?.length > 0 && (
          <div className="mb-4 p-3 rounded-xl border border-[#CFD8E3] bg-[#F2F5F8]">
            <h4 className="text-[#4B607E] text-xs font-semibold mb-2 flex items-center gap-1">
              <Brain className="w-3.5 h-3.5" /> AI Recommendations
            </h4>
            <ul className="space-y-1">
              {summary.recommendations.map((rec, i) => (
                <li key={i} className="text-ink-secondary text-xs flex items-start gap-2">
                  <span className="text-[#556C8C] shrink-0">{i + 1}.</span>{rec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Next challenge */}
        {summary.nextChallenge && (
          <div className="mb-5 p-3 rounded-xl border border-[#E3D7C2] bg-[#F7F3EC] text-xs text-warning flex items-center gap-2">
            <Target className="w-3.5 h-3.5 shrink-0" />
            <span><strong>Next Challenge:</strong> {summary.nextChallenge}</span>
          </div>
        )}

        {/* New achievements */}
        {(summary.newAchievements?.length ?? 0) > 0 && (
          <div className="mb-5">
            <h4 className="text-warning text-xs font-semibold mb-2">🎉 New Achievements</h4>
            <div className="flex flex-wrap gap-2">
              {summary.newAchievements?.map((a) => (
                <div key={a.id} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5EFE4] border border-[#E1D4BD] text-xs text-warning">
                  <span>{a.icon}</span> {a.name}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onNewDebate}
            className="flex-1 py-3 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all flex items-center justify-center gap-2">
            {newDebateIcon || <Swords className="w-4 h-4" />} {newDebateLabel}
          </button>
          <button onClick={onDashboard}
            className="flex-1 py-3 glass hover:bg-[#E4EAF1] text-ink font-bold rounded-xl transition-all border border-[#CFD8E3] flex items-center justify-center gap-2">
            <BarChart2 className="w-4 h-4" /> {dashboardLabel}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

