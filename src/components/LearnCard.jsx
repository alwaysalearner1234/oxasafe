import { useRef, useState } from 'react'
import { Card, btn, btnGhost, Notice } from './ui'
import { GLOSSARY } from '../lib/content'
import { buildExport, parseImport, clearAll, dayKey, KEYS, read, write } from '../lib/store'

export default function LearnCard({ state, onReplaceAll }) {
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [endpoint, setEndpoint] = useState(() => read(KEYS.ai, null)?.endpoint || '')
  const fileRef = useRef(null)

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(buildExport(state), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `oxalisafe-export-${dayKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
    setNotice('Exported. The file holds your profile, logs and checklist.')
  }

  const importJson = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const data = parseImport(await file.text())
      onReplaceAll(data)
      setNotice('Imported. Your data has been replaced with the file contents.')
    } catch (err) {
      setNotice(`Import failed: ${err.message}`)
    } finally {
      e.target.value = ''
    }
  }

  const wipe = () => {
    if (!window.confirm('Delete all OxaliSafe data on this device? Export first if you want a copy.')) return
    clearAll()
    onReplaceAll({ profile: null, symptoms: [], checklist: [], weather: null, insight: null })
    setNotice('All data on this device has been deleted.')
  }

  const saveEndpoint = () => {
    const v = endpoint.trim()
    if (v && !/^https?:\/\//.test(v)) return setNotice('The AI endpoint must start with https://')
    write(KEYS.ai, v ? { endpoint: v } : null)
    setNotice(v ? 'AI endpoint saved. Agents will try it first and fall back to built-in rules.' : 'AI endpoint removed. Built-in rules are in use.')
  }

  return (
    <Card eyebrow="Learn and manage" title="About your cold-safety care" action={
      <button type="button" onClick={() => setOpen((o) => !o)} className={btnGhost} aria-expanded={open}>
        {open ? 'Hide' : 'Show'}
      </button>
    }>
      {open && (
        <div className="space-y-6">
          <div>
            <p className="mb-3 font-bold">Key terms</p>
            <dl className="space-y-4">
              {GLOSSARY.map((g) => (
                <div key={g.term}>
                  <dt className="font-semibold">{g.term}</dt>
                  <dd className="mt-0.5 text-base leading-relaxed text-muted">{g.def}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border-t border-line pt-5">
            <p className="font-bold">Your data</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">Stored only in this browser. Export a copy before clearing or switching devices.</p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button type="button" onClick={exportJson} className={btnGhost}>Export JSON</button>
              <button type="button" onClick={() => fileRef.current?.click()} className={btnGhost}>Import JSON</button>
              <button type="button" onClick={wipe} className={`${btnGhost} text-alarm`}>Delete all</button>
            </div>
            <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importJson} />
          </div>

          <details className="border-t border-line pt-5">
            <summary className="cursor-pointer font-bold">Advanced: AI endpoint</summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Optional. Point this at a server you control that returns strict JSON. The app never stores API keys. Without an endpoint, built-in rules run.
            </p>
            <div className="mt-3 flex gap-2">
              <input className="min-h-12 w-full rounded-xl border border-line bg-page px-3 text-base" placeholder="https://your-server.example/agents" value={endpoint} onChange={(e) => setEndpoint(e.target.value)} />
              <button type="button" onClick={saveEndpoint} className={btn}>Save</button>
            </div>
          </details>

          <Notice>{notice}</Notice>
        </div>
      )}
    </Card>
  )
}
