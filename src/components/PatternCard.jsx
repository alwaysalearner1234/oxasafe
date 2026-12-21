import { Card, AgentBadge, btn, Notice } from './ui'

export default function PatternCard({ insight, busy, onRun, logCount }) {
  return (
    <Card eyebrow="14-day summary" title="Patterns to discuss" action={insight && <AgentBadge source={insight.agent_source} />}>
      {!insight ? (
        <p className="mb-4 text-base text-muted">Summarise your recent logs into points to bring to your care team.</p>
      ) : (
        <div className="space-y-4 text-base leading-relaxed">
          <p>{insight.summary}</p>
          {insight.peak_days.length > 0 && (
            <div>
              <p className="font-bold">Highest-score days</p>
              <ul className="mt-1 list-disc pl-5">{insight.peak_days.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          )}
          {insight.care_tips.length > 0 && (
            <div>
              <p className="font-bold">Ideas for your visit</p>
              <ul className="mt-1 list-disc pl-5">{insight.care_tips.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          )}
          <p className="text-sm text-muted">Based on {insight.log_count} entr{insight.log_count === 1 ? 'y' : 'ies'} in the last 14 days. Educational only, not a diagnosis.</p>
        </div>
      )}
      <button type="button" onClick={onRun} disabled={busy || logCount === 0} className={`${btn} mt-4 w-full`}>
        {busy ? 'Summarising…' : insight ? 'Refresh summary' : 'Summarise my logs'}
      </button>
      {logCount === 0 && <p className="mt-2 text-sm text-muted">Save at least one symptom entry first.</p>}
      <Notice>{insight?.notice}</Notice>
    </Card>
  )
}
