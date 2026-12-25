import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react'

const STATUS_STYLES = {
  pass: {
    icon: CheckCircle2,
    iconClass: 'text-emerald-400',
    scoreClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  warn: {
    icon: AlertTriangle,
    iconClass: 'text-amber-400',
    scoreClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  fail: {
    icon: XCircle,
    iconClass: 'text-rose-400',
    scoreClass: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
}

export default function AuditChecklist({ checks }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="mb-5 text-lg font-semibold text-white">Readiness Breakdown (6 Checks)</h2>
      <div className="space-y-3">
        {checks.map((check) => {
          const statusStyle = STATUS_STYLES[check.status] || STATUS_STYLES.fail
          const StatusIcon = statusStyle.icon
          return (
            <div
              key={check.id}
              className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-950/60 p-4"
            >
              <StatusIcon aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 ${statusStyle.iconClass}`} />
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-white">{check.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{check.reason}</p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-semibold ${statusStyle.scoreClass}`}>
                {check.score}/{check.maxScore}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
