import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Zap, BookOpen, ArrowRight } from 'lucide-react'
import SectionReveal from '../common/SectionReveal'

export default function CTASection() {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Matte architectural background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-[#EDF1F6] via-[#F5F6F9] to-[#EBF1EF]" />
        <div className="absolute inset-0 bg-grid opacity-45" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 100, repeat: Infinity, ease: 'linear' }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full border border-[#CED7E3]/70"
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <SectionReveal>
          <div className="inline-flex items-center gap-2.5 glass px-4 py-2 rounded-full hud-label text-primary-800 border border-[#C7D3E1] mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            Ready to calibrate reasoning
          </div>

          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-ink leading-tight mb-6">
            Train your mind like{' '}
            <span className="gradient-text">athletes train</span>{' '}
            their bodies.
          </h2>

          <p className="text-xl text-ink-secondary mb-12 max-w-2xl mx-auto leading-relaxed">
            Join 20,000+ critical thinkers who use AI Debate Partner to sharpen their reasoning, detect fallacies, and argue with confidence.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register"
              className="group flex items-center gap-3 px-10 py-4 btn-primary rounded-2xl text-base"
            >
              <Zap className="w-4 h-4 text-[#4C6585]" />
              Start Your First Debate
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/learn"
              className="group flex items-center gap-3 px-10 py-4 btn-glass rounded-2xl text-base"
            >
              <BookOpen className="w-4 h-4 text-primary-500" />
              Explore Fallacies
            </Link>
          </div>

          <p className="mt-8 hud-label text-ink-muted">
            No credit card · Free tier active · Cancel anytime
          </p>
        </SectionReveal>
      </div>
    </section>
  )
}
