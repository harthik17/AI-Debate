/**
 * Single chat bubble in the debate thread (user or Aria), with optional fallacy chips.
 */
import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Brain } from 'lucide-react'
import type { DebateMessage, Fallacy } from '../../types'

// ─── Message Bubble ────────────────────────────────────────────
export default function MessageBubble({ message, onFallacyClick }: { message: DebateMessage; onFallacyClick: (f: Fallacy) => void }) {
  const isUser = message.sender === 'user'
  const [showTooltip, setShowTooltip] = useState<string | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 15, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, type: 'spring', stiffness: 200 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isUser && (
          <div className="flex items-center gap-2 mb-1.5">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] border border-[#C3D0E0] flex items-center justify-center">
              <Brain className="w-3 h-3 text-ink" />
            </div>
            <span className="text-xs text-ink-muted font-medium">Aria — AI Coach</span>
          </div>
        )}
        <div className={`relative px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-[#E6ECF3] text-ink border border-[#C4D0DF] rounded-tr-sm'
            : 'glass text-ink border border-[#CFD8E3] rounded-tl-sm'
        }`}>
          {message.content}
        </div>

        {/* Fallacy badges */}
        {message.hasFallacy && message.fallacies && message.fallacies.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {message.fallacies.map((f, i) => (
              <button key={i} onClick={() => onFallacyClick(f)}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold transition-all hover:scale-105"
                style={{ background: `${f.color}20`, border: `1px solid ${f.color}40`, color: f.color }}>
                <AlertTriangle className="w-2.5 h-2.5" />
                {f.name} · {Math.round(f.confidence * 100)}%
              </button>
            ))}
          </div>
        )}

        {/* Argument scores for user messages */}
        {isUser && message.argumentScores && (
          <div className="flex items-center gap-3 mt-1 text-xs text-ink-muted">
            <span>Logic: <span className="text-[#556C8C] font-semibold">{message.argumentScores.logic}</span></span>
            <span>Evidence: <span className="text-success font-semibold">{message.argumentScores.evidence}</span></span>
            <span className="font-semibold" style={{ color: message.argumentScores.overall >= 70 ? '#4F7D70' : '#997744' }}>
              Overall: {message.argumentScores.overall}%
            </span>
          </div>
        )}

        <div className="text-xs text-ink-soft mt-1">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </motion.div>
  )
}

