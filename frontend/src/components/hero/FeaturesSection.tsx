import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { MessageSquare, Users, BarChart3, Mic, BookOpen, Trophy, Brain, TrendingUp } from 'lucide-react'
import SectionReveal from '../common/SectionReveal'

const FEATURES = [
  { icon: MessageSquare, title: 'Real-Time AI Debates', description: 'Engage in live debates with Gemini AI that adapts to your skill level and challenges your reasoning.', color: '#587192', bg: '#EDF2F7', border: '#CFD9E5', code: '01' },
  { icon: Users, title: 'AI Personalities', description: 'Choose from 5 distinct AI debate styles: Socratic, Aggressive, Empathetic, Logical, or Devil\'s Advocate.', color: '#696C8E', bg: '#EFEFF5', border: '#D3D4E2', code: '02' },
  { icon: BarChart3, title: 'Debate Analytics', description: 'Deep performance insights with radar charts, logic score trends, and fallacy breakdown analysis.', color: '#5B7C8C', bg: '#ECF2F5', border: '#CBD8DE', code: '03' },
  { icon: Mic, title: 'Voice Debate UI', description: 'Practice verbal argumentation with voice input support for a more immersive debate experience.', color: '#8E6B7A', bg: '#F4EEF1', border: '#DECED5', code: '04' },
  { icon: BookOpen, title: 'Learning Hub', description: '50+ reasoning modules, fallacy flashcards, quizzes, and structured critical thinking courses.', color: '#4F7D70', bg: '#EBF2F0', border: '#C9DBD5', code: '05' },
  { icon: Trophy, title: 'Gamification', description: 'Earn XP, unlock achievements, climb tier rankings from Bronze to Diamond, and maintain streaks.', color: '#967647', bg: '#F5F0E8', border: '#E1D5C1', code: '06' },
  { icon: Brain, title: 'AI Coaching', description: 'Personalized coaching tips powered by Gemini AI based on your debate history and weak points.', color: '#5B7E8E', bg: '#EBF2F4', border: '#C9D9DF', code: '07' },
  { icon: TrendingUp, title: 'Progress Tracking', description: 'Visualize your critical thinking growth with detailed skill radar charts and improvement curves.', color: '#8F6C58', bg: '#F5EFEA', border: '#E0D2C6', code: '08' },
]

export default function FeaturesSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.05 })

  return (
    <section id="features" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-35" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-6">
            <Brain className="w-3.5 h-3.5 text-primary-500" />
            Platform Modules
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-ink mb-4">
            Everything you need to <span className="gradient-text">master debate</span>
          </h2>
          <p className="text-ink-secondary text-lg max-w-2xl mx-auto">
            A complete ecosystem for developing world-class argumentation and critical thinking skills.
          </p>
        </SectionReveal>

        <div ref={ref} className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.45, delay: i * 0.06 }}
                className="rounded-2xl p-6 card-hover group backdrop-blur-md shadow-card"
                style={{ background: feature.bg, border: `1px solid ${feature.border}` }}
              >
                <div className="flex items-start justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 bg-white/90"
                    style={{ border: `1px solid ${feature.border}` }}>
                    <Icon className="w-5 h-5" style={{ color: feature.color }} />
                  </div>
                  <span className="hud-label text-ink-soft">{feature.code}</span>
                </div>
                <h3 className="text-ink font-display font-bold mb-2">{feature.title}</h3>
                <p className="text-ink-secondary text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
