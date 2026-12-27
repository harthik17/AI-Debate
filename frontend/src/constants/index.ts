const stripSlash = (url: string) => url.replace(/\/+$/, '')

export const API_URL = stripSlash(import.meta.env.VITE_API_URL || 'http://localhost:5000')
export const SOCKET_URL = stripSlash(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000')

export const TIER_COLORS = {
  Bronze: '#A18266',
  Silver: '#7A8596',
  Gold: '#9E854E',
  Platinum: '#6F7B8E',
  Diamond: '#5B7E91',
}

export const TIER_ICONS = {
  Bronze: '🥉',
  Silver: '🥈',
  Gold: '🥇',
  Platinum: '💎',
  Diamond: '💠',
}

export const DIFFICULTY_COLORS = {
  beginner: '#4F7D70',
  intermediate: '#997744',
  advanced: '#9B5F69',
  expert: '#6D6F94',
}

export const AI_PERSONALITIES = [
  { id: 'logical', name: 'The Logician', description: 'Pure logic and structured arguments', icon: '🧠' },
  { id: 'socratic', name: 'The Socratic', description: 'Questions your every assumption', icon: '🤔' },
  { id: 'aggressive', name: 'The Challenger', description: 'Forcefully challenges weak points', icon: '⚡' },
  { id: 'empathetic', name: 'The Empath', description: 'Understanding but still rigorous', icon: '💙' },
  { id: 'devil_advocate', name: "Devil's Advocate", description: 'Always takes the opposing view', icon: '😈' },
]

export const FALLACY_COLORS: Record<string, string> = {
  ad_hominem: '#9B5F69',
  strawman: '#997744',
  slippery_slope: '#6D6F94',
  appeal_to_emotion: '#9C6D82',
  false_dilemma: '#5B7E8E',
  bandwagon: '#4F7D70',
  hasty_generalization: '#9C715B',
  appeal_to_authority: '#637899',
  circular_reasoning: '#9A6363',
  red_herring: '#726E94',
}

export const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Demo', href: '#demo' },
  { label: 'Fallacies', href: '#fallacies' },
  { label: 'Analytics', href: '#analytics' },
  { label: 'Pricing', href: '#pricing' },
]

export const PRICING_PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'forever',
    description: 'Perfect for getting started',
    features: [
      '5 debates per month',
      'Basic fallacy detection',
      'Limited analytics',
      'Community access',
      '10 learning modules',
    ],
    cta: 'Get Started Free',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 19,
    period: 'month',
    description: 'For serious debate practitioners',
    features: [
      'Unlimited debates',
      'Advanced AI fallacy detection',
      'Full analytics dashboard',
      'All AI personalities',
      'Voice debate mode',
      'Priority AI responses',
      'Export debate transcripts',
      'All 50+ learning modules',
    ],
    cta: 'Start Pro Trial',
    highlighted: true,
  },
  {
    id: 'education',
    name: 'Education',
    price: 49,
    period: 'month',
    description: 'For classrooms and institutions',
    features: [
      'Everything in Pro',
      'Up to 30 student accounts',
      'Teacher dashboard',
      'Assignment creation',
      'Progress tracking',
      'Custom debate topics',
      'API access',
      'Dedicated support',
    ],
    cta: 'Contact Sales',
    highlighted: false,
  },
]
