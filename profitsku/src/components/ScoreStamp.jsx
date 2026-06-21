// src/components/ScoreStamp.jsx
import { scoreTier } from '../lib/profitEngine.js'

const TIER_STYLES = {
  excellent: { ring: '#1A7A5E', text: '#125743', bg: '#E4F1EC' },
  good: { ring: '#2D8659', text: '#1A7A5E', bg: '#ECF4EF' },
  warning: { ring: '#A8730A', text: '#7A5407', bg: '#FBF1DD' },
  loss: { ring: '#B91C1C', text: '#7F1414', bg: '#FBEAEA' },
}

export default function ScoreStamp({ score, size = 'md' }) {
  const tier = scoreTier(score)
  const style = TIER_STYLES[tier.id]
  const dims = size === 'sm' ? 'w-11 h-11 text-[10px]' : 'w-16 h-16 text-xs'
  const numSize = size === 'sm' ? 'text-base' : 'text-2xl'

  return (
    <div className="inline-flex flex-col items-center gap-1" title={`${tier.label} — score ${score}/100`}>
      <div
        className={`relative ${dims} rounded-full flex items-center justify-center font-mono font-semibold select-none`}
        style={{
          backgroundColor: style.bg,
          color: style.text,
          border: `2px solid ${style.ring}`,
          transform: 'rotate(-4deg)',
        }}
      >
        <span className={numSize}>{score}</span>
      </div>
      <span
        className="uppercase tracking-wider font-sans font-semibold text-[10px]"
        style={{ color: style.text }}
      >
        {tier.emoji} {tier.label}
      </span>
    </div>
  )
}
