import { useState } from 'react'
import {
  AlertCircle,
  GitBranch,
  KeyRound,
  Loader2,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { parsePRInput } from './utils/urlParser'
import { auditPR } from './utils/auditPR'
import { generateReviewComment, generatePRTemplate } from './utils/markdownGenerator'
import { fetchLiveSamplePRUrl, fetchPullRequestData } from './services/githubApi'
import { DEMO_PRS } from './data/demoPRs'
import ScoreGauge from './components/ScoreGauge'
import PRSnapshot from './components/PRSnapshot'
import AuditChecklist from './components/AuditChecklist'
import ActionOutputCard from './components/ActionOutputCard'

const RECENT_AUDITS_KEY = 'prlens_recent_audits'
const RECENT_TONE_STYLES = {
  emerald: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15',
  amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15',
  rose: 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/15',
}

function readRecentAudits() {
  try {
    const stored = JSON.parse(window.localStorage.getItem(RECENT_AUDITS_KEY) || '[]')
    if (!Array.isArray(stored)) return []
    return stored
      .filter((item) => (
        item &&
        typeof item.url === 'string' &&
        typeof item.title === 'string' &&
        Number.isFinite(item.score) &&
        ['emerald', 'amber', 'rose'].includes(item.tone)
      ))
      .slice(0, 4)
  } catch {
    return []
  }
}

function FeatureCard({ number, title, description }) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <span className="mb-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-sm font-bold text-slate-200">
        {number}
      </span>
      <h3 className="font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </article>
  )
}

function DashboardSkeleton() {
  return (
    <div aria-label="Loading pull request audit" aria-busy="true" className="animate-pulse space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900" />
          <div className="h-64 rounded-2xl border border-slate-800 bg-slate-900" />
        </div>
        <div className="h-[34rem] rounded-2xl border border-slate-800 bg-slate-900 lg:col-span-7" />
      </div>
      <div className="h-72 rounded-2xl border border-slate-800 bg-slate-900" />
    </div>
  )
}

export default function App() {
  const [input, setInput] = useState('')
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [activeMode, setActiveMode] = useState(null)
  const [recentAudits, setRecentAudits] = useState(readRecentAudits)

  function applyAudit(pr, files, options = {}) {
    const auditResult = auditPR(pr, files)
    setResult({
      pr,
      files,
      auditResult,
      isDemo: Boolean(options.isDemo),
      rateLimit: options.rateLimit || null,
    })
    setError('')
    if (!options.isDemo) {
      const recentAudit = {
        url: options.url || pr?.html_url || '',
        title: pr?.title || 'Untitled pull request',
        score: auditResult.totalScore,
        tone: auditResult.tone,
      }
      if (recentAudit.url) {
        setRecentAudits((previousAudits) => {
          const nextAudits = [
            recentAudit,
            ...previousAudits.filter((item) => item.url !== recentAudit.url),
          ].slice(0, 4)
          try {
            window.localStorage.setItem(RECENT_AUDITS_KEY, JSON.stringify(nextAudits))
          } catch {
            // Keep the current session usable if browser storage is unavailable.
          }
          return nextAudits
        })
      }
    }
  }

  async function runAudit(rawInput) {
    setError('')
    setActiveMode('live')
    setLoading(true)
    try {
      const parsed = parsePRInput(rawInput)
      const data = await fetchPullRequestData({ ...parsed, token })
      const url = data.pr?.html_url || `https://github.com/${parsed.owner}/${parsed.repo}/pull/${parsed.pullNumber}`
      applyAudit(data.pr, data.files, { rateLimit: data.rateLimit, url })
    } catch (caughtError) {
      setResult(null)
      setError(caughtError instanceof Error ? caughtError.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    runAudit(input)
  }

  function handleRecentAuditClick(url) {
    setInput(url)
    runAudit(url)
  }

  function loadDemo(demo, mode) {
    setLoading(false)
    setError('')
    setActiveMode(mode)
    setInput(demo.url)
    applyAudit(demo.pr, demo.files, { isDemo: true })
  }

  function loadDemoInstead() {
    loadDemo(DEMO_PRS.passing, 'passing')
  }

  async function loadLiveDemo() {
    setError('')
    setActiveMode('live')
    setLoading(true)
    try {
      const url = await fetchLiveSamplePRUrl(token)
      setInput(url)
      await runAudit(url)
    } catch (caughtError) {
      setResult(null)
      setError(caughtError instanceof Error ? caughtError.message : 'Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  const reviewMarkdown = result
    ? generateReviewComment(result.pr, result.auditResult)
    : ''
  const templateMarkdown = result ? generatePRTemplate(result.pr) : ''

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <nav className="border-b border-slate-800/80 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#top" className="flex items-center gap-3" aria-label="PRLens home">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-slate-900 text-emerald-300">
              <ShieldCheck aria-hidden="true" className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-lg font-bold tracking-tight text-white">PRLens</span>
              <span className="hidden text-xs text-slate-400 sm:block">Open-Source PR Readiness Auditor</span>
            </span>
          </a>
          <a
            href="https://github.com/YOUR_GITHUB_USERNAME/prlens"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
          >
            <GitBranch aria-hidden="true" className="h-4 w-4" />
            GitHub
          </a>
        </div>
      </nav>

      <main id="top" className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <section className="mx-auto max-w-3xl py-12 text-center sm:py-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300">
            <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-emerald-300" />
            Built for clearer, faster code reviews
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            <span className="block">Audit any GitHub PR</span>
            <span className="block">in 5 seconds</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
            Get instant 100-point readiness checks and copyable mentor review comments for your next PR.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-3 shadow-2xl shadow-black/20 sm:p-4">
            <label htmlFor="pr-url" className="sr-only">GitHub pull request URL</label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
                <input
                  id="pr-url"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="https://github.com/owner/repo/pull/123 or owner/repo#123"
                  autoComplete="url"
                  className="h-12 w-full truncate rounded-xl border border-slate-800 bg-slate-950 pl-12 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-slate-600 focus:ring-2 focus:ring-slate-700/60"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 text-sm font-bold text-slate-950 transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Search aria-hidden="true" className="h-4 w-4" />}
                {loading ? 'Auditing…' : 'Audit PR'}
              </button>
            </div>

            <div className="mt-3 flex flex-col items-stretch justify-between gap-3 border-t border-slate-800/80 pt-3 sm:flex-row sm:items-center">
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => loadDemo(DEMO_PRS.passing, 'passing')}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition sm:text-center ${activeMode === 'passing' ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20' : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'}`}
                >
                  Try Passing Demo (100/100)
                </button>
                <button
                  type="button"
                  onClick={() => loadDemo(DEMO_PRS.needsWork, 'needsWork')}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition sm:text-center ${activeMode === 'needsWork' ? 'border-rose-500/30 bg-rose-500/15 text-rose-300 hover:bg-rose-500/20' : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'}`}
                >
                  Try Needs-Work Demo
                </button>
                <button
                  type="button"
                  onClick={loadLiveDemo}
                  disabled={loading}
                  className={`rounded-lg border px-3 py-2 text-left text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60 sm:text-center ${activeMode === 'live' ? 'border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/15' : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'}`}
                >
                  Try Live GitHub PR
                </button>
              </div>
              <button
                type="button"
                aria-expanded={showToken}
                onClick={() => setShowToken((visible) => !visible)}
                className="inline-flex items-center gap-2 self-start rounded-lg px-2 py-2 text-xs font-medium text-slate-400 transition hover:text-white sm:self-auto"
              >
                <KeyRound aria-hidden="true" className="h-4 w-4" />
                Optional GitHub Token
              </button>
            </div>

            {recentAudits.length > 0 && (
              <div className="mt-3 border-t border-slate-800/80 pt-3 text-left">
                <p className="mb-2 text-xs font-semibold text-slate-500">Recent Audits</p>
                <div className="flex flex-wrap gap-2">
                  {recentAudits.map((recentAudit) => (
                    <button
                      key={recentAudit.url}
                      type="button"
                      title={`${recentAudit.title} — ${recentAudit.url}`}
                      onClick={() => handleRecentAuditClick(recentAudit.url)}
                      disabled={loading}
                      className={`max-w-full truncate rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 ${RECENT_TONE_STYLES[recentAudit.tone]}`}
                    >
                      <span className="inline-block max-w-48 truncate align-bottom">{recentAudit.title}</span>
                      <span className="ml-2 font-bold">{recentAudit.score}/100</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showToken && (
              <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-left">
                <label htmlFor="github-token" className="mb-2 block text-xs font-semibold text-slate-300">Personal Access Token</label>
                <input
                  id="github-token"
                  type="password"
                  value={token}
                  onChange={(event) => setToken(event.target.value)}
                  autoComplete="off"
                  placeholder="github_pat_…"
                  className="h-11 w-full rounded-lg border border-slate-800 bg-slate-950 px-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-slate-600 focus:ring-2 focus:ring-slate-700/60"
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">Kept in memory only. Raises GitHub API limit from 60 to 5,000 req/hr.</p>
              </div>
            )}
          </form>
        </section>

        {error && (
          <div role="alert" className="mx-auto mb-6 flex max-w-5xl flex-col gap-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-100 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              <p className="text-sm leading-6">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadDemoInstead}
              className="shrink-0 rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/25"
            >
              Load Demo Instead
            </button>
          </div>
        )}

        {loading ? (
          <DashboardSkeleton />
        ) : result ? (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-5">
                <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
                  <h2 className="mb-5 text-sm font-semibold uppercase tracking-wider text-slate-400">Readiness Score</h2>
                  <ScoreGauge
                    score={result.auditResult.totalScore}
                    verdict={result.auditResult.verdict}
                    tone={result.auditResult.tone}
                  />
                </section>
                <PRSnapshot pr={result.pr} stats={result.auditResult.stats} isDemo={result.isDemo} />
              </div>
              <div className="lg:col-span-7">
                <AuditChecklist checks={result.auditResult.checks} />
              </div>
            </div>
            <ActionOutputCard reviewMarkdown={reviewMarkdown} templateMarkdown={templateMarkdown} />
            {!result.isDemo && result.rateLimit && result.rateLimit.remaining !== null && result.rateLimit.limit !== null && (
              <p className="text-center text-xs text-slate-500">
                GitHub API remaining: {result.rateLimit.remaining}/{result.rateLimit.limit}
              </p>
            )}
          </div>
        ) : (
          <section className="mx-auto max-w-5xl pb-8">
            <div className="mb-5 flex items-center justify-center gap-2 text-sm font-medium text-slate-300">
              <Sparkles aria-hidden="true" className="h-4 w-4 text-emerald-300" />
              A good PR gives reviewers a clear path to yes
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <FeatureCard
                number="01"
                title="100-Point Rubric"
                description="Review six deterministic checks for issue links, description quality, diff scope, merge readiness, title clarity, and verification."
              />
              <FeatureCard
                number="02"
                title="Zero Login Required"
                description="Audit public pull requests with GitHub's public API. Use an optional token only when you need a higher rate limit."
              />
              <FeatureCard
                number="03"
                title="Copyable Mentor Checklist"
                description="Turn the audit into a concise, actionable review comment or start from a clean PR template."
              />
            </div>
          </section>
        )}

        <footer className="mt-12 border-t border-slate-900 py-6 text-center text-xs text-slate-600">
          PRLens checks public pull request metadata in your browser to help make reviews clearer.
        </footer>
      </main>
    </div>
  )
}
