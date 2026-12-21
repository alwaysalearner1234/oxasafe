import { useRef, useState } from 'react'
import { Card, btn, btnGhost, input, Notice } from './ui'
import { buildExport, parseImport, clearAll, dayKey, KEYS, read, write } from '../lib/store'

// Settings: export / import / API key / clear. Everything stays in this browser.
export default function SettingsView({ state, onReplaceAll, onBack, onToast }) {
  const [notice, setNotice] = useState('')
  const [apiKey, setApiKey] = useState(() => read(KEYS.ai, null)?.key || '')
  const [keySaved, setKeySaved] = useState(false)
  const fileRef = useRef(null)

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(buildExport(state), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `oxasafe-data-${dayKey()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setNotice('Exported. The file holds your profile, logs and checklist.')
  }

  const importJson = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const data = parseImport(await file.text())
      onReplaceAll(data)
      setNotice('Imported. Your data has been replaced with the file contents.')
    } catch (err) {
      setNotice(`Import failed: ${err.message}`)
    }
  }

  const saveKey = () => {
    const current = read(KEYS.ai, null) || {}
    const trimmed = apiKey.trim()
    if (trimmed) write(KEYS.ai, { ...current, key: trimmed })
    else write(KEYS.ai, { ...current, key: undefined })
    setKeySaved(true)
    setNotice(trimmed ? 'API key saved in this browser only.' : 'API key removed.')
    onToast?.(trimmed ? 'API key saved.' : 'API key removed.')
  }

  const clearEverything = () => {
    if (!window.confirm('Delete all OxaliSafe data on this device, including logs, profile and API key? This cannot be undone. Export first if you want a copy.')) return
    clearAll()
    setApiKey('')
    onReplaceAll({ profile: null, symptoms: [], checklist: [], weather: null, insight: null })
    setNotice('All data cleared.')
    onToast?.('All data cleared.')
  }

  return (
    <section aria-labelledby="settings-title" className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Settings</p>
          <h2 id="settings-title" className="text-2xl font-extrabold tracking-tight">Your data</h2>
        </div>
        <button type="button" onClick={onBack} className={btnGhost}>Back</button>
      </div>

      <Card title="Export my data" eyebrow="Backup">
        <p className="text-base text-muted">Downloads all logs and your profile as a JSON file named oxasafe-data-{dayKey()}.json.</p>
        <button type="button" onClick={exportJson} className={`${btn} mt-3 w-full`}>Export My Data</button>
      </Card>

      <Card title="Import data" eyebrow="Restore">
        <p className="text-base text-muted">Pick a backup JSON file. It replaces the data currently on this device.</p>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={importJson} className="sr-only" aria-label="Import data file" />
        <button type="button" onClick={() => fileRef.current?.click()} className={`${btnGhost} mt-3 w-full`}>Import Data</button>
      </Card>

      <Card title="AI API key" eyebrow="Optional">
        <label htmlFor="ai-key" className="text-sm font-semibold text-muted">API key</label>
        <input
          id="ai-key"
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => { setApiKey(e.target.value); setKeySaved(false) }}
          placeholder="Paste your key"
          className={`${input} mt-1`}
        />
        <p className="mt-2 text-sm text-muted">Stored only in this browser's localStorage. It is never sent to OxaliSafe.</p>
        <button type="button" onClick={saveKey} disabled={keySaved} className={`${btn} mt-3 w-full`}>
          {keySaved ? 'Saved' : 'Save key'}
        </button>
      </Card>

      <Card title="Clear all data" eyebrow="Danger zone" className="border-alarm">
        <p className="text-base text-muted">Removes every log, your profile and the API key from this browser. Export first if you want a copy.</p>
        <button type="button" onClick={clearEverything} className="min-h-12 mt-3 w-full rounded-xl border-2 border-alarm px-4 text-base font-bold text-alarm">
          Clear All Data
        </button>
      </Card>

      <Notice>{notice}</Notice>
    </section>
  )
}
