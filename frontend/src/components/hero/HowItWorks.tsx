import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { MessageSquare, Brain, Zap, AlertTriangle, TrendingUp, BarChart3 } from 'lucide-react'
import SectionReveal from '../common/SectionReveal'

const STEPS = [
  { icon: MessageSquare, title: 'User Argument', description: 'You present your argument or position on any topic', color: '#587192', bg: '#EDF2F7', step: '01' },
  { icon: Brain, title: 'AI Analysis', description: 'Our hybrid NLP engine analyzes your reasoning in real-time', color: '#696C8E', bg: '#EFEFF5', step: '02' },
  { icon: Zap, title: 'Gemini Response', description: 'Gemini AI generates an intelligent counter-argument', color: '#5B7E8E', bg: '#EBF2F4', step: '03' },
  { icon: AlertTriangle, title: 'Fallacy Detection', description: 'Hugging Face + rule-based engine identifies logical fallacies', color: '#967647', bg: '#F5F0E8', step: '04' },
  { icon: TrendingUp, title: 'Reasoning Feedback', description: 'Personalized coaching tips to strengthen your arguments', color: '#4F7D70', bg: '#EBF2F0', step: '05' },
  { icon: BarChart3, title: 'Performance Analytics', description: 'Track your critical thinking growth over time', color: '#8E6B7A', bg: '#F4EEF1', step: '06' },
]

export default function HowItWorks() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-35" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-6">
            System Pipeline
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-ink mb-4">
            How it <span className="gradient-text">works</span>
          </h2>
          <p className="text-ink-secondary text-lg max-w-2xl mx-auto">
            A sophisticated AI pipeline that transforms every debate into a learning opportunity.
          </p>
        </SectionReveal>

        <div ref={ref} className="relative">
          {/* Architectural center spine */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#B7C6D8] to-transparent hidden lg:block" />

          <div className="space-y-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon
              const isLeft = i % 2 === 0
              return (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: isLeft ? -32 : 32 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.55, delay: i * 0.08 }}
                  className={`flex items-center gap-8 ${isLeft ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}
                >
                  {/* Content */}
                  <div className={`flex-1 ${isLeft ? 'lg:text-right' : 'lg:text-left'}`}>
                    <div className={`glass-card hud-frame p-6 inline-block max-w-sm card-hover ${isLeft ? 'lg:ml-auto' : ''}`}>
                      <div className={`flex items-center gap-3 mb-3 ${isLeft ? 'lg:flex-row-reverse' : ''}`}>
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ background: step.bg, border: `1px solid ${step.color}35` }}>
                          <Icon className="w-5 h-5" style={{ color: step.color }} />
                        </div>
                        <div>
                          <div className="hud-label font-semibold" style={{ color: step.color }}>
                            STAGE {step.step}
                          </div>
                          <h3 className="text-ink font-display font-bold">{step.title}</h3>
                        </div>
                      </div>
                      <p className="text-ink-secondary text-sm">{step.description}</p>
                    </div>
                  </div>

                  {/* Center precision node */}
                  <div className="hidden lg:flex w-11 h-11 rounded-xl items-center justify-center flex-shrink-0 z-10 shadow-card bg-white"
                    style={{ border: `1.5px solid ${step.color}70` }}>
                    <span className="font-mono text-xs font-semibold" style={{ color: step.color }}>{step.step}</span>
                  </div>

                  {/* Spacer */}
                  <div className="flex-1 hidden lg:block" />
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
