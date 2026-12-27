/**
 * Slide-in sidebar explaining a detected fallacy with a 'Try Again' rewrite tool.
 */
import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Loader2, RefreshCw, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { debateService } from '../../services/debate.service'
import type { Fallacy } from '../../types'

// ─── Fallacy Panel (with Try Again) ──────────────────────────
export default function FallacyPanel({ fallacy, onClose }: { fallacy: Fallacy; onClose: () => void }) {
  const [tryAgainMode, setTryAgainMode] = useState(false)
  const [rewritten, setRewritten]       = useState('')
  const [comparing, setComparing]       = useState(false)
  const [comparison, setComparison]     = useState<any>(null)

  const handleCompare = async () => {
    if (!rewritten.trim()) return
    setComparing(true)
    try {
      const data = await debateService.tryAgain(fallacy.highlightedText || '', rewritten, fallacy.name)
      setComparison(data)
    } catch {
      toast.error('Comparison failed')
    } finally {
      setComparing(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 320 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 320 }}
      className="fixed right-4 top-1/2 -translate-y-1/2 z-50 w-80 glass-dark rounded-2xl p-5 border shadow-glass"
      style={{ borderColor: `${fallacy.color}40` }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" style={{ color: fallacy.color }} />
          <span className="font-bold text-sm" style={{ color: fallacy.color }}>{fallacy.name}</span>
        </div>
        <button onClick={onClose} className="text-ink-muted hover:text-ink text-sm">
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-ink-secondary text-xs leading-relaxed mb-2">{fallacy.description}</p>

      {fallacy.why && (
        <div className="bg-[#EFF2F6] rounded-lg p-2 mb-2 border border-[#CFD8E3]">
          <p className="text-ink-secondary text-xs font-semibold mb-0.5">Why it's a fallacy:</p>
          <p className="text-ink-secondary text-xs leading-relaxed">{fallacy.why}</p>
        </div>
      )}

      {fallacy.highlightedText && (
        <div className="bg-[#F5EAEC] border border-[#DFC4C8] rounded-lg p-2 mb-2">
          <p className="text-error text-xs italic">"{fallacy.highlightedText}"</p>
        </div>
      )}

      {fallacy.correction && (
        <div className="bg-[#E8F0ED] border border-[#C5D8D2] rounded-lg p-2 mb-3">
          <p className="text-success text-xs font-semibold mb-0.5">How to fix it:</p>
          <p className="text-ink-secondary text-xs leading-relaxed">{fallacy.correction}</p>
        </div>
      )}

      {/* Confidence bar */}
      <div className="flex items-center gap-2 text-xs mb-3">
        <span className="text-ink-muted">Confidence:</span>
        <div className="flex-1 h-1.5 bg-[#E4EAF1] rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${Math.round(fallacy.confidence * 100)}%`, background: fallacy.color }} />
        </div>
        <span className="font-bold" style={{ color: fallacy.color }}>{Math.round(fallacy.confidence * 100)}%</span>
      </div>

      {/* Try Again */}
      {!tryAgainMode ? (
        <button
          onClick={() => setTryAgainMode(true)}
          className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold rounded-lg border border-[#C4D0DF] text-[#556C8C] hover:bg-[#E6ECF3] transition-all"
        >
          <RefreshCw className="w-3 h-3" /> Try Again — Rewrite Argument
        </button>
      ) : (
        <div className="space-y-2">
          <p className="text-ink-secondary text-xs">Rewrite your argument without the fallacy:</p>
          <textarea
            value={rewritten}
            onChange={(e) => setRewritten(e.target.value)}
            rows={3}
            placeholder="Write a stronger version..."
            className="w-full pastel-input rounded-lg px-3 py-2 text-ink text-xs resize-none outline-none focus:border-[#8EA4BF]"
          />
          <button
            onClick={handleCompare}
            disabled={comparing || !rewritten.trim()}
            className="w-full py-2 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm disabled:opacity-40 text-ink text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1"
          >
            {comparing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
            Compare
          </button>

          {comparison && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1.5 mt-2">
              <div className={`text-xs p-2 rounded-lg border ${comparison.original.hasFallacy ? 'bg-[#F5EAEC] border-[#DFC4C8] text-error' : 'bg-[#E8F0ED] border-[#C5D8D2] text-success'}`}>
                Original: {comparison.original.hasFallacy ? `⚠ Fallacy detected (${comparison.original.score}%)` : `✓ Clean (${comparison.original.score}%)`}
              </div>
              <div className={`text-xs p-2 rounded-lg border ${comparison.rewritten.hasFallacy ? 'bg-[#F5EAEC] border-[#DFC4C8] text-error' : 'bg-[#E8F0ED] border-[#C5D8D2] text-success'}`}>
                Rewritten: {comparison.rewritten.hasFallacy ? `⚠ Still has fallacy (${comparison.rewritten.score}%)` : `✓ Clean (${comparison.rewritten.score}%)`}
              </div>
              {comparison.improvement !== 0 && (
                <div className={`text-xs font-bold text-center ${comparison.improvement > 0 ? 'text-success' : 'text-error'}`}>
                  {comparison.improvement > 0 ? `+${comparison.improvement}%` : `${comparison.improvement}%`} improvement
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  )
}

