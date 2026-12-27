/**
 * Adaptive quiz flow: Setup -> Active Questions -> Result Breakdown.
 */
import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, CheckCircle, ChevronRight, Lightbulb, RefreshCw, TrendingUp, X } from 'lucide-react'
import { quizService, type QuizResult } from '../../services/quiz.service'
import type { QuizQuestion, QuizMode } from '../../types'

// ─── Quiz difficulty / category config ───────────────────────
const DIFFICULTIES = [
  { id: 'all',          label: 'All Levels',    color: '#6D6F94' },
  { id: 'beginner',     label: 'Beginner',      color: '#4F7D70' },
  { id: 'intermediate', label: 'Intermediate',  color: '#997744' },
  { id: 'advanced',     label: 'Advanced',      color: '#9B5F69' },
  { id: 'expert',       label: 'Expert',        color: '#6D6F94' },
]

const QUIZ_MODES: { id: QuizMode; label: string; icon: string; desc: string }[] = [
  { id: 'random',    label: 'Random Quiz',       icon: '🎲', desc: 'Mix of all topics' },
  { id: 'practice',  label: 'Practice Quiz',     icon: '📝', desc: 'Focus on one topic' },
  { id: 'weakness',  label: 'Weakness Quiz',     icon: '🎯', desc: 'Target your weak spots' },
]

const CATEGORIES = [
  { id: 'logical_fallacies',  label: 'Logical Fallacies',  icon: '⚠️' },
  { id: 'critical_thinking',  label: 'Critical Thinking',  icon: '🧠' },
  { id: 'argument_analysis',  label: 'Argument Analysis',  icon: '🔍' },
  { id: 'evidence_and_claims',label: 'Evidence & Claims',   icon: '📊' },
  { id: 'debate_strategy',    label: 'Debate Strategy',     icon: '⚔️' },
  { id: 'cognitive_biases',   label: 'Cognitive Biases',    icon: '🪞' },
  { id: 'persuasion',         label: 'Persuasion',          icon: '🎤' },
  { id: 'socratic_reasoning', label: 'Socratic Reasoning',  icon: '🤔' },
  { id: 'ethics',             label: 'Ethics',              icon: '⚖️' },
  { id: 'philosophy',         label: 'Philosophy',          icon: '📜' },
  { id: 'logical_reasoning',  label: 'Logical Reasoning',   icon: '🔢' },
  { id: 'counterarguments',   label: 'Counterarguments',    icon: '↩️' },
  { id: 'decision_making',    label: 'Decision Making',     icon: '🎯' },
  { id: 'communication',      label: 'Communication',       icon: '💬' },
  { id: 'general_reasoning',  label: 'General Reasoning',   icon: '💡' },
]

// ─── Quiz Setup Screen ────────────────────────────────────────
function QuizSetup({ onStart }: {
  onStart: (cfg: { difficulty: string; category: string; mode: QuizMode; count: number }) => void
}) {
  const [difficulty, setDifficulty] = useState('all')
  const [category, setCategory]     = useState('')
  const [mode, setMode]             = useState<QuizMode>('random')
  const [count, setCount]           = useState(5)

  const handleStart = () => {
    onStart({
      difficulty: difficulty === 'all' ? '' : difficulty,
      category:   mode === 'random' ? '' : category,
      mode,
      count,
    })
  }

  return (
    <div className="space-y-6">

      {/* Mode selector */}
      <div>
        <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider mb-2">Quiz Mode</p>
        <div className="grid grid-cols-3 gap-2">
          {QUIZ_MODES.map(m => (
            <button key={m.id} onClick={() => setMode(m.id)}
              className={`p-3 rounded-xl border text-left transition-all ${mode === m.id ? 'border-[#8EA4BF] bg-[#EBF0F5]' : 'border-[#CFD8E3] hover:border-[#A8B8CC]'}`}
            >
              <div className="text-lg mb-1">{m.icon}</div>
              <div className="text-ink text-xs font-semibold">{m.label}</div>
              <div className="text-ink-muted text-xs">{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Difficulty */}
      <div>
        <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider mb-2">Difficulty</p>
        <div className="flex flex-wrap gap-2">
          {DIFFICULTIES.map(d => (
            <button key={d.id} onClick={() => setDifficulty(d.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${difficulty === d.id ? 'font-bold' : 'border-[#D4DCE6] bg-white/75 text-ink-secondary hover:text-ink'}`}
              style={difficulty === d.id ? { background: `${d.color}28`, borderColor: `${d.color}88`, color: '#3A4250' } : {}}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category (only for practice mode) */}
      {mode === 'practice' && (
        <div>
          <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider mb-2">Topic</p>
          <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
            <button
              onClick={() => setCategory('')}
              className={`px-3 py-2 rounded-xl border text-left text-xs transition-all ${category === '' ? 'border-[#8EA4BF] bg-[#EBF0F5] text-ink' : 'border-[#CFD8E3] text-ink-secondary hover:text-ink'}`}
            >
              All Topics
            </button>
            {CATEGORIES.map(c => (
              <button key={c.id} onClick={() => setCategory(c.id)}
                className={`px-3 py-2 rounded-xl border text-left text-xs transition-all ${category === c.id ? 'border-[#8EA4BF] bg-[#EBF0F5] text-ink' : 'border-[#CFD8E3] text-ink-secondary hover:text-ink'}`}
              >
                {c.icon} {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Question count */}
      <div>
        <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider mb-2">Number of Questions</p>
        <div className="flex gap-2">
          {[5, 10, 15].map(n => (
            <button key={n} onClick={() => setCount(n)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${count === n ? 'bg-[#E6ECF3] border-[#8EA4BF] text-ink' : 'border-[#D4DCE6] bg-white/75 text-ink-secondary hover:text-ink'}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <button onClick={handleStart}
        className="w-full py-3.5 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
        <Brain className="w-4 h-4" />
        Start Quiz
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ─── Active Quiz Screen ───────────────────────────────────────
function ActiveQuiz({ questions, onFinish }: {
  questions: QuizQuestion[]
  onFinish: (answers: { questionId: string; selectedAnswer: number }[], timeSpent: number) => void
}) {
  const [currentQ, setCurrentQ]       = useState(0)
  const [selected, setSelected]       = useState<number | null>(null)
  const [answers, setAnswers]         = useState<{ questionId: string; selectedAnswer: number }[]>([])
  const [showHint, setShowHint]       = useState(false)
  const startTime                     = useRef(Date.now())

  const q = questions[currentQ]
  const progress = ((currentQ) / questions.length) * 100

  const handleAnswer = (idx: number) => {
    if (selected !== null) return
    setSelected(idx)
  }

  const handleNext = () => {
    if (selected === null) return
    const newAnswers = [...answers, { questionId: q._id, selectedAnswer: selected }]
    setAnswers(newAnswers)

    if (currentQ < questions.length - 1) {
      setCurrentQ(c => c + 1)
      setSelected(null)
      setShowHint(false)
    } else {
      const timeSpent = Math.round((Date.now() - startTime.current) / 1000)
      onFinish(newAnswers, timeSpent)
    }
  }

  const diffColor: Record<string, string> = {
    beginner: '#4F7D70', intermediate: '#997744', advanced: '#9B5F69', expert: '#6D6F94'
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-ink-secondary text-sm">Question {currentQ + 1} / {questions.length}</span>
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize"
            style={{ background: `${diffColor[q.difficulty] || '#6D6F94'}20`, color: diffColor[q.difficulty] || '#6D6F94' }}>
            {q.difficulty}
          </span>
        </div>
        <span className="text-xs text-ink-muted capitalize">{q.module}</span>
      </div>

      {/* Progress bar */}
      <div className="score-bar mb-5">
        <div className="score-fill transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Question */}
      <h3 className="text-ink font-bold text-base mb-5 leading-relaxed">{q.question}</h3>

      {/* Options */}
      <div className="space-y-2.5 mb-5">
        {q.options.map((opt, i) => (
          <button key={i} onClick={() => handleAnswer(i)}
            disabled={selected !== null}
            className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
              selected === null
                ? 'border-[#CFD8E3] text-ink-secondary hover:border-[#8EA4BF] hover:bg-[#E6ECF3]'
                : i === selected
                  ? 'border-[#8EA4BF] bg-[#E6ECF3] text-ink'
                  : 'border-[#DFE5EE] text-ink-muted cursor-not-allowed'
            }`}
          >
            <span className="mr-3 font-bold text-ink-muted">{String.fromCharCode(65 + i)}.</span>{opt}
          </button>
        ))}
      </div>

      {/* Hint */}
      {q.hint && (
        <div className="mb-4">
          {!showHint ? (
            <button onClick={() => setShowHint(true)}
              className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-[#3F5573] transition-colors">
              <Lightbulb className="w-3.5 h-3.5" />
              Show hint
            </button>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="flex items-start gap-2 text-xs text-[#85673B] bg-[#F5EFE4] border border-[#E3D7C2] rounded-lg px-3 py-2">
              <Lightbulb className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              {q.hint}
            </motion.div>
          )}
        </div>
      )}

      {/* Next button */}
      {selected !== null && (
        <motion.button initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          onClick={handleNext}
          className="w-full py-3 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm">
          {currentQ < questions.length - 1 ? 'Next Question' : 'See Results'}
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      )}
    </div>
  )
}

// ─── Quiz Result Screen ───────────────────────────────────────
function QuizResultScreen({ result, onRetry, onNewQuiz }: {
  result: QuizResult
  onRetry: () => void
  onNewQuiz: () => void
}) {
  const pct = result.accuracy
  const emoji = pct >= 80 ? '🏆' : pct >= 60 ? '🎯' : '📚'
  const msg   = pct >= 80 ? 'Excellent work!' : pct >= 60 ? 'Good effort!' : 'Keep practising!'

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    return m > 0 ? `${m}m ${s % 60}s` : `${s}s`
  }

  return (
    <div>
      {/* Summary */}
      <div className="text-center mb-6">
        <div className="text-5xl mb-3">{emoji}</div>
        <h3 className="text-2xl font-bold text-ink mb-1">Quiz Complete!</h3>
        <p className="text-ink-secondary text-sm">{msg}</p>
      </div>

      {/* Score grid */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: 'Score',     value: `${result.correctAnswers} / ${result.totalQuestions}`, color: '#6D6F94' },
          { label: 'Accuracy',  value: `${result.accuracy}%`,       color: pct >= 60 ? '#4F7D70' : '#9B5F69' },
          { label: 'XP Earned', value: `+${result.xpEarned} XP`,    color: '#997744' },
          { label: 'Time',      value: formatTime(result.timeSpent), color: '#5B7E8E' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass rounded-xl p-3 border border-[#CFD8E3] text-center">
            <div className="font-bold text-lg" style={{ color }}>{value}</div>
            <div className="text-ink-muted text-xs">{label}</div>
          </div>
        ))}
      </div>

      {/* Per-question breakdown */}
      <div className="mb-5">
        <p className="text-ink-secondary text-xs font-semibold uppercase tracking-wider mb-3">Question Review</p>
        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {result.answers.map((a, i) => (
            <div key={i}
              className={`p-3 rounded-xl border text-xs ${a.isCorrect ? 'bg-[#F0F5F3] border-[#C5D8D2]' : 'bg-[#F8F1F2] border-[#DFC4C8]'}`}>
              <div className="flex items-start gap-2 mb-1">
                {a.isCorrect
                  ? <CheckCircle className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                  : <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />}
                <p className="text-ink-secondary leading-snug">{a.questionText}</p>
              </div>
              {!a.isCorrect && (
                <p className="text-success text-xs ml-5">
                  Correct answer: <span className="font-semibold">{a.correctText}</span>
                </p>
              )}
              <p className="text-ink-muted text-xs ml-5 mt-1">{a.explanation}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Weak areas */}
      {result.weakCategories.length > 0 && (
        <div className="mb-5 p-3 rounded-xl border border-[#E3D7C2] bg-[#F7F3EC]">
          <p className="text-warning text-xs font-semibold mb-1.5 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Needs Improvement
          </p>
          <div className="flex flex-wrap gap-1.5">
            {result.weakCategories.map(c => (
              <span key={c} className="text-xs px-2 py-0.5 rounded-full bg-[#F5EFE4] text-[#85673B] capitalize">
                {c.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
          {result.recommendedNext && (
            <p className="text-ink-secondary text-xs mt-2">
              Recommended: <span className="text-[#556C8C] capitalize">{result.recommendedNext.replace(/_/g, ' ')}</span>
            </p>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button onClick={onRetry}
          className="flex-1 py-2.5 border border-[#CFD8E3] text-ink-secondary hover:text-ink font-semibold rounded-xl transition-all text-sm flex items-center justify-center gap-2">
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
        <button onClick={onNewQuiz}
          className="flex-1 py-2.5 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all text-sm flex items-center justify-center gap-2">
          <Brain className="w-3.5 h-3.5" /> New Quiz
        </button>
      </div>
    </div>
  )
}


// ─── Main QuizSection ─────────────────────────────────────────
export default function QuizSection() {
  type Phase = 'setup' | 'loading' | 'active' | 'submitting' | 'result' | 'error'

  const [phase,     setPhase]     = useState<Phase>('setup')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [result,    setResult]    = useState<QuizResult | null>(null)
  const [errorMsg,  setErrorMsg]  = useState('')
  const lastConfig = useRef<{ difficulty: string; category: string; mode: QuizMode; count: number } | null>(null)

  const handleStart = async (cfg: { difficulty: string; category: string; mode: QuizMode; count: number }) => {
    lastConfig.current = cfg
    setPhase('loading')
    setErrorMsg('')
    try {
      let data
      if (cfg.mode === 'weakness') {
        data = await quizService.getWeaknessQuiz({ count: cfg.count, difficulty: cfg.difficulty || undefined })
      } else {
        data = await quizService.getQuestions({
          difficulty: cfg.difficulty || undefined,
          category:   cfg.category   || undefined,
          count:      cfg.count,
          mode:       cfg.mode,
        })
      }
      // Ensure we actually got questions
      if (!data.questions || data.questions.length === 0) {
        setErrorMsg('No questions found for those settings. Try a different difficulty or topic.')
        setPhase('error')
        return
      }
      setQuestions(data.questions)
      setPhase('active')
    } catch (e: any) {
      setErrorMsg(e?.response?.data?.error || 'Failed to load questions. Please try again.')
      setPhase('error')
    }
  }

  const handleFinish = async (
    answers: { questionId: string; selectedAnswer: number }[],
    timeSpent: number
  ) => {
    setPhase('submitting')
    try {
      const data = await quizService.submitResult({
        answers,
        timeSpent,
        quizType:   lastConfig.current?.category || 'fallacy_identification',
        difficulty: lastConfig.current?.difficulty,
        category:   lastConfig.current?.category,
      })
      setResult(data.result)
      setPhase('result')
    } catch (e: any) {
      // Saving failed (e.g. network issue) — build a basic local result
      // so the user still sees their score
      const correctCount = 0 // we can't verify server-side, so show 0 with a note
      setResult({
        id: 'local',
        score: 0,
        totalQuestions: answers.length,
        correctAnswers: correctCount,
        incorrectAnswers: answers.length,
        accuracy: 0,
        xpEarned: 0,
        timeSpent,
        answers: [],
        weakCategories: [],
        recommendedNext: null,
      })
      setErrorMsg('Could not connect to server to verify answers. Results not saved.')
      setPhase('result')
    }
  }

  const handleNewQuiz = () => {
    setPhase('setup')
    setResult(null)
    setQuestions([])
  }

  const handleRetry = () => {
    if (lastConfig.current) handleStart(lastConfig.current)
  }

  return (
    <div>
      <AnimatePresence mode="wait">
        {phase === 'setup' && (
          <motion.div key="setup" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <QuizSetup onStart={handleStart} />
          </motion.div>
        )}

        {phase === 'loading' && (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-[#C4D0DF] border-t-[#6F86A6] animate-spin" />
            <p className="text-ink-secondary text-sm">Loading your personalised questions…</p>
          </motion.div>
        )}

        {phase === 'active' && questions.length > 0 && (
          <motion.div key="active" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <ActiveQuiz questions={questions} onFinish={handleFinish} />
          </motion.div>
        )}

        {phase === 'submitting' && (
          <motion.div key="submitting" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-10 h-10 rounded-full border-2 border-[#C4D0DF] border-t-[#6F86A6] animate-spin" />
            <p className="text-ink-secondary text-sm">Calculating your results…</p>
          </motion.div>
        )}

        {phase === 'result' && result && (
          <motion.div key="result" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {errorMsg && (
              <div className="mb-4 px-3 py-2 rounded-lg border border-[#E1D4BD] bg-[#F5EFE4] text-warning text-xs">
                ⚠️ {errorMsg}
              </div>
            )}
            <QuizResultScreen result={result} onRetry={handleRetry} onNewQuiz={handleNewQuiz} />
          </motion.div>
        )}

        {phase === 'error' && (
          <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="text-center py-12">
            <div className="text-4xl mb-3">⚠️</div>
            <p className="text-error text-sm mb-4">{errorMsg}</p>
            <button onClick={() => setPhase('setup')}
              className="px-5 py-2.5 bg-gradient-to-r from-[#DDE6F0] to-[#CFDCEB] hover:from-[#D3DFEC] hover:to-[#C3D4E7] border border-[#B0C2D6] shadow-glow-sm text-ink font-bold rounded-xl transition-all text-sm">
              Back to Setup
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

