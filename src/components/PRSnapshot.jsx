import { ExternalLink, FileCode2, GitBranch, GitPullRequest, Minus, Plus } from 'lucide-react'

const STATE_STYLES = {
  Merged: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  Draft: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  Open: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  Closed: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
}

function getPullRequestState(pr) {
  if (pr.merged) return 'Merged'
  if (pr.draft) return 'Draft'
  if (pr.state === 'open') return 'Open'
  return 'Closed'
}

export default function PRSnapshot({ pr, stats, isDemo }) {
  const pullRequest = pr || {}
  const user = pullRequest.user || {}
  const head = pullRequest.head || {}
  const base = pullRequest.base || {}
  const baseRepository = base.repo || {}
  const headRepository = head.repo || {}
  const state = getPullRequestState(pullRequest)
  const stateStyle = STATE_STYLES[state]
  const repository = baseRepository.full_name || headRepository.full_name || 'Repository'
  const additions = stats?.additions ?? pullRequest.additions ?? 0
  const deletions = stats?.deletions ?? pullRequest.deletions ?? 0
  const changedFiles = stats?.changedFiles ?? pullRequest.changed_files ?? 0

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 text-slate-200">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {isDemo && (
          <span className="rounded-full border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-300">
            Demo Data
          </span>
        )}
        <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${stateStyle}`}>
          {state}
        </span>
      </div>

      <div className="flex min-w-0 items-start gap-3">
        <GitPullRequest aria-hidden="true" className="mt-1 h-5 w-5 shrink-0 text-slate-400" />
        <div className="min-w-0 flex-1">
          {isDemo ? (
            <span
              title="Simulated demo PR"
              className="inline-flex min-w-0 max-w-full items-start gap-2 text-lg font-semibold text-white"
            >
              <span className="min-w-0 break-words">{pullRequest.title || 'Untitled pull request'}</span>
            </span>
          ) : (
            <a
              href={pullRequest.html_url || '#'}
              target="_blank"
              rel="noreferrer"
              className="group inline-flex min-w-0 max-w-full items-start gap-2 text-lg font-semibold text-white hover:text-slate-300"
            >
              <span className="min-w-0 break-words">{pullRequest.title || 'Untitled pull request'}</span>
              <ExternalLink aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-slate-500 group-hover:text-slate-300" />
            </a>
          )}
          <p className="mt-1 text-sm text-slate-400">#{pullRequest.number ?? '—'}</p>
        </div>
      </div>

      <div className="mt-5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-300">
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt=""
            className="h-8 w-8 rounded-full border border-slate-700"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-slate-300">
            {(user.login || '?').slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="max-w-full break-all font-medium text-slate-200">@{user.login || 'unknown'}</span>
        <span className="text-slate-600">·</span>
        <span className="min-w-0 max-w-full break-words text-slate-400">{repository}</span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-slate-300">
          <GitBranch aria-hidden="true" className="h-4 w-4 text-slate-400" />
          <span className="max-w-full break-all">{head.ref || 'unknown'}</span>
          <span className="text-slate-600">→</span>
          <span className="max-w-full break-all">{base.ref || 'unknown'}</span>
        </span>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Plus aria-hidden="true" className="h-3.5 w-3.5 text-emerald-400" />
            Additions
          </div>
          <p className="mt-1 text-lg font-semibold text-emerald-300">+{additions}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Minus aria-hidden="true" className="h-3.5 w-3.5 text-rose-400" />
            Deletions
          </div>
          <p className="mt-1 text-lg font-semibold text-rose-300">-{deletions}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <FileCode2 aria-hidden="true" className="h-3.5 w-3.5 text-slate-400" />
            Files
          </div>
          <p className="mt-1 text-lg font-semibold text-slate-200">{changedFiles}</p>
        </div>
      </div>
    </section>
  )
}

