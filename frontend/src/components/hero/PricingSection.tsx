import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import { Check, Zap, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PRICING_PLANS } from '../../constants'
import SectionReveal from '../common/SectionReveal'

export default function PricingSection() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <section id="pricing" className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-35" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionReveal className="text-center mb-16">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-6">
            Access Tiers
          </div>
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-ink mb-4">
            Simple, <span className="gradient-text">transparent</span> pricing
          </h2>
          <p className="text-ink-secondary text-lg max-w-2xl mx-auto">
            Start free, upgrade when you're ready. No hidden fees.
          </p>
        </SectionReveal>

        <div ref={ref} className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {PRICING_PLANS.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className={`relative glass-card p-8 card-hover ${
                plan.highlighted
                  ? 'hud-frame border-[#9FB2C9] bg-gradient-to-b from-white to-[#EDF2F7]'
                  : ''
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-[#DCE5F0] text-[#354458] hud-label font-semibold px-4 py-1 rounded-full border border-[#B2C4D8]">
                  <Star className="w-3 h-3 fill-[#4C6585] text-[#4C6585]" />
                  Recommended
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-ink font-display font-bold text-xl mb-1">{plan.name}</h3>
                <p className="text-ink-secondary text-sm mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-mono font-bold text-ink">${plan.price}</span>
                  {plan.price > 0 && <span className="text-ink-muted text-sm font-mono">/{plan.period}</span>}
                  {plan.price === 0 && <span className="text-ink-muted text-sm font-mono">forever</span>}
                </div>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-sm text-ink-secondary">
                    <Check className="w-4 h-4 text-success flex-shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>

              {plan.id === 'education' ? (
                <a
                  href="mailto:hello@aidebatepartner.com"
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all duration-200 btn-glass"
                >
                  {plan.cta}
                </a>
              ) : (
                <Link
                  to="/register"
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all duration-200 ${
                    plan.highlighted ? 'btn-primary' : 'btn-glass'
                  }`}
                >
                  {plan.highlighted && <Zap className="w-4 h-4" />}
                  {plan.cta}
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
