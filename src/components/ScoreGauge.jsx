const TONE_STYLES = {
  emerald: {
    ring: 'stroke-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  amber: {
    ring: 'stroke-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  rose: {
    ring: 'stroke-rose-400',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
}

export default function ScoreGauge({ score, verdict, tone }) {
  const size = 160
  const strokeWidth = 12
  const radius = 74
  const circumference = 2 * Math.PI * 74
  const dashOffset = circumference - (score / 100) * circumference
  const toneStyles = TONE_STYLES[tone] || TONE_STYLES.rose

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-40 w-40">
        <svg
          aria-label={`Readiness score ${score} out of 100`}
          className="h-full w-full"
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-slate-800"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className={`-rotate-90 origin-center transition-all duration-700 ease-out ${toneStyles.ring}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-white">{score}</span>
          <span className="text-sm text-slate-400">/ 100</span>
        </div>
      </div>
      <span className={`mt-3 rounded-full border px-3 py-1 text-sm font-semibold ${toneStyles.badge}`}>
        {verdict}
      </span>
    </div>
  )
}
