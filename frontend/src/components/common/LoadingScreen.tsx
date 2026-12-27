import { motion } from 'framer-motion'
import { Brain } from 'lucide-react'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 pastel-canvas flex items-center justify-center z-50">
      <div className="text-center">
        <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed border-[#A8B8CC]"
          />
          <motion.div
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E2EAF3] to-[#E6EFEC] flex items-center justify-center shadow-glow-blue border border-[#C3D0E0]"
          >
            <Brain className="w-8 h-8 text-[#4C6585]" />
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
        >
          <h2 className="text-xl font-display font-bold text-ink mb-1.5">AI Debate Partner</h2>
          <p className="hud-label text-ink-muted">Initializing neural systems</p>
        </motion.div>
        <div className="mt-6 flex justify-center gap-2">
          {['#8DA3BD', '#9DA3B8', '#89A69D'].map((c, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: c }}
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
