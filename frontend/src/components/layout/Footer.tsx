import { Link } from 'react-router-dom'
import { Brain, GitFork, ExternalLink, Mail, Shield, Zap } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="relative border-t border-[#D3DCE7] bg-[#EEF1F5]/90">
      <div className="absolute inset-0 bg-grid opacity-35 pointer-events-none" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#DCE5F0] to-[#E3ECE9] flex items-center justify-center border border-[#BECBD9] shadow-glow-sm">
                <Brain className="w-5 h-5 text-[#4C6585]" />
              </div>
              <span className="font-display font-bold text-xl text-ink">AI Debate Partner</span>
            </Link>
            <p className="text-ink-secondary text-sm leading-relaxed mb-6 max-w-xs">
              The future of AI-powered critical thinking training. Think sharper, argue better, reason deeper.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: GitFork, href: 'https://github.com', label: 'GitHub' },
                { icon: ExternalLink, href: 'https://twitter.com', label: 'Twitter' },
                { icon: ExternalLink, href: 'https://linkedin.com', label: 'LinkedIn' },
                { icon: Mail, href: 'mailto:hello@aidebatepartner.com', label: 'Email' },
              ].map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 glass rounded-lg flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-white transition-all duration-200">
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="hud-label text-ink font-semibold mb-4">Product</h4>
            <ul className="space-y-3">
              {['Features', 'Pricing', 'Demo', 'Changelog', 'Roadmap'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-ink-secondary hover:text-ink text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Learn */}
          <div>
            <h4 className="hud-label text-ink font-semibold mb-4">Learn</h4>
            <ul className="space-y-3">
              {['Fallacy Library', 'Debate Guides', 'Critical Thinking', 'Logic Basics', 'Blog'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-ink-secondary hover:text-ink text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="hud-label text-ink font-semibold mb-4">Legal</h4>
            <ul className="space-y-3">
              {['Privacy Policy', 'Terms of Service', 'AI Ethics', 'Cookie Policy', 'GDPR'].map((item) => (
                <li key={item}>
                  <a href="#" className="text-ink-secondary hover:text-ink text-sm transition-colors">{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-[#D3DCE7] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-ink-muted text-xs font-mono">
            © 2024 AI DEBATE PARTNER · ALL RIGHTS RESERVED
          </p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-ink-muted text-xs font-mono">
              <Shield className="w-3.5 h-3.5 text-success" />
              <span>SOC 2 COMPLIANT</span>
            </div>
            <div className="flex items-center gap-2 text-ink-muted text-xs font-mono">
              <Zap className="w-3.5 h-3.5 text-warning" />
              <span>GEMINI AI ENGINE</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
