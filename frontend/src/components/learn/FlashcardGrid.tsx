/**
 * Interactive flip-card grid for quick fallacy revision.
 * Fetches cards directly from `GET /api/fallacies/library`.
 */
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import { fallacyService } from '../../services/fallacy.service'
import { FALLACY_COLORS } from '../../constants'
import type { FallacyLibraryItem } from '../../types'

function FlashCard({ card }: { card: FallacyLibraryItem }) {
  const [flipped, setFlipped] = useState(false)
  const color = FALLACY_COLORS[card.type] || '#6D6F94'

  return (
    <div className="perspective-1000 h-44 cursor-pointer" onClick={() => setFlipped(!flipped)}>
      <motion.div
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.45 }}
        className="relative w-full h-full transform-style-3d"
      >
        {/* Front */}
        <div className="absolute inset-0 backface-hidden glass-card rounded-2xl flex flex-col items-center justify-center p-4"
          style={{ borderColor: `${color}45` }}>
          <div className="text-3xl mb-2">{card.icon}</div>
          <div className="text-ink font-display font-bold text-center">{card.name}</div>
          <div className="hud-label text-ink-muted mt-2">Click to reveal</div>
        </div>
        {/* Back */}
        <div className="absolute inset-0 backface-hidden glass-card rounded-2xl flex flex-col items-center justify-center p-4"
          style={{ transform: 'rotateY(180deg)', borderColor: `${color}55`, background: '#F2F5F8' }}>
          <p className="text-ink text-sm text-center leading-relaxed">{card.description}</p>
        </div>
      </motion.div>
    </div>
  )
}

export default function FlashcardGrid() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })
  const cards: FallacyLibraryItem[] = data?.fallacies || []

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-ink-muted gap-2 text-sm">
        <Loader2 className="w-4 h-4 animate-spin" /> Loading flashcards from API...
      </div>
    )
  }

  if (isError) {
    return (
      <div className="glass-card p-8 text-center text-ink-secondary text-sm">
        Could not load flashcards from the backend API.
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="glass-card p-8 text-center text-ink-muted text-sm">
        No flashcards returned by the backend yet.
      </div>
    )
  }

  return (
    <div>
      <p className="text-ink-secondary text-sm mb-6">Click each card to reveal the definition.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card, i) => (
          <motion.div key={card.type} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <FlashCard card={card} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
