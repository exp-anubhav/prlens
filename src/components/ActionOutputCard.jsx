import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'

export default function ActionOutputCard({ reviewMarkdown, templateMarkdown }) {
  const [activeTab, setActiveTab] = useState('review')
  const [copied, setCopied] = useState(false)
  const copiedTimeout = useRef(null)
  const markdown = activeTab === 'review' ? reviewMarkdown : templateMarkdown

  useEffect(() => () => {
    if (copiedTimeout.current) clearTimeout(copiedTimeout.current)
  }, [])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(markdown || '')
      setCopied(true)
      if (copiedTimeout.current) clearTimeout(copiedTimeout.current)
      copiedTimeout.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const tabClass = (isActive) => isActive
    ? 'border-slate-600 bg-slate-800 text-white'
    : 'border-slate-800 bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200'

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Markdown output">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'review'}
            onClick={() => setActiveTab('review')}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${tabClass(activeTab === 'review')}`}
          >
            GitHub Review Comment
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'template'}
            onClick={() => setActiveTab('template')}
            className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${tabClass(activeTab === 'template')}`}
          >
            Clean PR Template
          </button>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="ml-auto inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700"
        >
          {copied ? (
            <>
              <Check aria-hidden="true" className="h-4 w-4 text-emerald-400" />
              Copied!
            </>
          ) : (
            <>
              <Copy aria-hidden="true" className="h-4 w-4" />
              Copy Markdown
            </>
          )}
        </button>
      </div>
      <pre
        role="tabpanel"
        className="mt-4 max-h-80 overflow-x-auto overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-slate-200"
      >
        {markdown || ''}
      </pre>
    </section>
  )
}
