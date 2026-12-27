import { motion } from 'framer-motion'

export default function GradientOrbs() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Matte atmospheric mist — cool steel blue */}
      <motion.div
        animate={{
          x: [0, 36, -24, 0],
          y: [0, -28, 36, 0],
          scale: [1, 1.05, 0.97, 1],
        }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-48 -left-48 w-[640px] h-[640px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(214,225,237,0.58) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      {/* Matte atmospheric mist — soft pewter cloud */}
      <motion.div
        animate={{
          x: [0, -32, 26, 0],
          y: [0, 30, -22, 0],
          scale: [1, 0.95, 1.08, 1],
        }}
        transition={{ duration: 32, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
        className="absolute -bottom-48 -right-48 w-[700px] h-[700px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(226,226,236,0.58) 0%, transparent 70%)',
          filter: 'blur(65px)',
        }}
      />
      {/* Matte atmospheric mist — pale sage mist */}
      <motion.div
        animate={{
          x: [0, 40, -18, 0],
          y: [0, -30, 26, 0],
          scale: [1, 1.06, 0.94, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut', delay: 8 }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(218,230,226,0.48) 0%, transparent 70%)',
          filter: 'blur(70px)',
        }}
      />

      {/* Subtle architectural orbital rings for futuristic depth */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 120, repeat: Infinity, ease: 'linear' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[920px] h-[920px] rounded-full border border-[#D4DDE8]/55"
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 160, repeat: Infinity, ease: 'linear' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1240px] h-[1240px] rounded-full border border-dashed border-[#D8DFE8]/45"
      />
    </div>
  )
}
