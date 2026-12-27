/**
 * Animated voice waveform bars and Aria speaking indicator avatar.
 */
import { motion } from 'framer-motion'
import { Brain } from 'lucide-react'

// ─── Waveform visualiser ──────────────────────────────────────
export function Waveform({ active, color = '#5E7899' }: { active: boolean; color?: string }) {
  const bars = 20
  return (
    <div className="flex items-center gap-[3px] h-10">
      {Array.from({ length: bars }).map((_, i) => (
        <motion.div
          key={i}
          className="rounded-full w-1"
          style={{ background: color }}
          animate={active ? { height: ['4px', `${Math.random() * 28 + 8}px`, '4px'] } : { height: '4px' }}
          transition={{ duration: 0.5 + Math.random() * 0.4, repeat: active ? Infinity : 0, delay: i * 0.04, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

// ─── AI Speaking Avatar ───────────────────────────────────────
export function AISpeakingAvatar({ speaking }: { speaking: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      {speaking && (
        <>
          <motion.div className="absolute w-24 h-24 rounded-full border border-[#A8B8CC]"
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }} />
          <motion.div className="absolute w-20 h-20 rounded-full border border-[#C4D0DF]"
            animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} />
        </>
      )}
      <div className={`relative w-16 h-16 rounded-full flex items-center justify-center shadow-glow-blue transition-all duration-300 ${
        speaking ? 'bg-gradient-to-br from-[#CFDCEB] to-[#D6E3DF] border border-[#AEBFD3] scale-110' : 'bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0]'
      }`}>
        <Brain className="w-8 h-8 text-ink" />
      </div>
    </div>
  )
}

