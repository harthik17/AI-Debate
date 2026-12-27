/**
 * Compact 5-bar meter showing how strong the user's latest argument was.
 */
import { motion } from 'framer-motion'
import { BarChart2 } from 'lucide-react'
import type { ArgumentScores } from '../../types'

// ─── Argument Strength Meter ──────────────────────────────────
export default function ArgumentStrengthMeter({ scores }: { scores: ArgumentScores }) {
  const bars = [
    { label: 'Logic',       value: scores.logic },
    { label: 'Evidence',    value: scores.evidence },
    { label: 'Relevance',   value: scores.relevance },
    { label: 'Persuasion',  value: scores.persuasion },
    { label: 'Clarity',     value: scores.clarity },
  ]
  const color = scores.overall >= 75 ? '#4F7D70' : scores.overall >= 50 ? '#997744' : '#9B5F69'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-xl border border-[#CFD8E3] p-3 mb-3"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold text-ink-secondary flex items-center gap-1">
          <BarChart2 className="w-3 h-3" /> Argument Strength
        </span>
        <span className="text-sm font-black" style={{ color }}>{scores.overall}%</span>
      </div>
      {/* Overall bar */}
      <div className="h-2 bg-[#EFF2F6] rounded-full mb-2 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${scores.overall}%` }}
          transition={{ duration: 0.6 }}
        />
      </div>
      {/* Individual bars */}
      <div className="grid grid-cols-5 gap-1">
        {bars.map(({ label, value }) => (
          <div key={label} className="text-center">
            <div className="h-1 bg-[#EFF2F6] rounded-full mb-0.5 overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-[#8EA4BF]"
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <div className="text-ink-muted text-[9px]">{label}</div>
            <div className="text-ink text-[9px] font-bold">{value}</div>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

