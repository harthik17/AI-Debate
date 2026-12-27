/**
 * Live Platform Telemetry Section (landing page)
 * Replaces fake static stats/testimonials with real counts fetched from the backend API.
 */
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { useQuery } from '@tanstack/react-query'
import { BookOpen, MessageSquare, Users, Cpu } from 'lucide-react'
import { fallacyService } from '../../services/fallacy.service'
import { topicService } from '../../services/topic.service'
import { AI_PERSONALITIES } from '../../constants'
import AnimatedCounter from '../common/AnimatedCounter'

export default function TrustSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  const { data: fallacyData } = useQuery({
    queryKey: ['fallacy-library'],
    queryFn: fallacyService.getLibrary,
  })
  const { data: topicData } = useQuery({
    queryKey: ['topics'],
    queryFn: () => topicService.getTopics(),
  })

  const liveStats = [
    { value: fallacyData?.total ?? 0, label: 'Fallacy Patterns', icon: BookOpen },
    { value: topicData?.total ?? 0, label: 'Curated Topics', icon: MessageSquare },
    { value: AI_PERSONALITIES.length, label: 'AI Personalities', icon: Users },
    { value: 3, label: 'Debate Modes', icon: Cpu },
  ]

  return (
    <section className="relative py-20 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-35" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {liveStats.map((stat, i) => {
            const Icon = stat.icon
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="glass-card p-6 text-center card-hover"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EDF2F7] border border-[#CFD9E5] flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5 text-[#587192]" />
                </div>
                <div className="text-3xl sm:text-4xl font-mono font-bold text-ink mb-1">
                  {inView ? <AnimatedCounter end={stat.value} /> : stat.value}
                </div>
                <div className="hud-label text-ink-muted">{stat.label}</div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
