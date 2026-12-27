/**
 * Live Fallacy Library Showcase (landing page)
 * Fetches fallacy cards directly from `GET /api/fallacies/library`.
 */
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, ChevronDown, ChevronUp, CheckCircle, Loader2 } from 'lucide-react'
import { fallacyService } from '../../services/fallacy.service'
import { FALLACY_COLORS } from '../../constants'
import SectionReveal from '../common/SectionReveal'
import type { FallacyLibraryItem } from '../../types'

const SOFT_BG_MAP: Record<string, string> = {
  ad_hominem: '#F5EAEC',
  strawman: '#F5EFE4',
  slippery_slope: '#ECEBF3',
  appeal_to_emotion: '#F4ECEF',
  false_dilemma: '#EBF2F4',
  bandwagon: '#EBF2F0',
  hasty_generalization: '#F5EFEA',
  appeal_to_authority: '#EDF2F7',
  circular_reasoning: '#F5ECEC',
  red_herring: '#EFEFF5',
}

function FallacyCard({ fallacy, index }: { fallacy: FallacyLibraryItem; index: number }) {
  const [expanded, setExpanded] = useState(false)
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })
  const color = FALLACY_COLORS[fallacy.type] || '#6D6F94'
  const bg = SOFT_BG_MAP[fallacy.type] || '#EEF2F7'

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="glass-card overflow-hidden card-hover cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
              style={{ background: bg, border: `1px solid ${color}35` }}>
              {fallacy.icon}
            </div>
            <div>
              <h3 className="text-ink font-display font-bold text-sm">{fallacy.name}</h3>
              <span className="hud-label text-[10px] px-2 py-0.5 rounded-md font-medium"
                style={{ background: bg, color }}>
                {fallacy.category}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hud-label text-[9px] text-ink-soft">{fallacy.severity}</span>
            {expanded ? <ChevronUp className="w-4 h-4 text-ink-muted" /> : <ChevronDown className="w-4 h-4 text-ink-muted" />}
          </div>
        </div>

        <p className="text-ink-secondary text-xs leading-relaxed">{fallacy.description}</p>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="border-t border-[#DFE6EE]"
          >
            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2 hud-label text-error font-semibold mb-2">
                  <AlertTriangle className="w-3 h-3" /> Fallacious Example
                </div>
                <p className="text-ink text-xs italic bg-[#F5EAEC] border border-[#DFC4C8] rounded-lg p-3">
                  {fallacy.example}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 hud-label text-success font-semibold mb-2">
                  <CheckCircle className="w-3 h-3" /> Corrected Version
                </div>
                <p className="text-ink text-xs italic bg-[#E8F0ED] border border-[#C2D6D0] rounded-lg p-3">
                  {fallacy.correctedExample}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function FallacyShowcase() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })
  const fallacies: FallacyLibraryItem[] = data?.fallacies || []

  return (
    <section id="fallacies" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-35" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-[#F5EFE4] px-4 py-2 rounded-full hud-label text-warning border border-[#E1D4BD] mb-6">
            <AlertTriangle className="w-3.5 h-3.5" />
            Detection Taxonomy
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-ink mb-4">
            Detect <span className="gradient-text">logical fallacies</span> instantly
          </h2>
          <p className="text-ink-secondary text-lg max-w-2xl mx-auto">
            Live definitions loaded from the backend fallacy library. Click any card to inspect an example and fix.
          </p>
        </SectionReveal>

        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-ink-muted gap-2 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading fallacy library from API...
          </div>
        ) : isError ? (
          <div className="glass-card p-8 text-center text-ink-secondary text-sm">
            Could not load fallacy library from the backend API.
          </div>
        ) : fallacies.length === 0 ? (
          <div className="glass-card p-8 text-center text-ink-muted text-sm">
            No fallacies returned by the backend yet.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {fallacies.map((fallacy, i) => (
              <FallacyCard key={fallacy.type} fallacy={fallacy} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
