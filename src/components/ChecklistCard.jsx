import { CHECKLIST_ITEMS, priorityFor } from '../lib/content'
import { Card } from './ui'

// Daily checklist. Items are highlighted when today's cold-risk level calls for them.
export default function ChecklistCard({ today, record, priorities, onSave }) {
  const done = new Set(record?.completed_items || [])
  const priority = new Set(priorityFor(priorities))

  const toggle = (id) => {
    const next = new Set(done)
    next.has(id) ? next.delete(id) : next.add(id)
    onSave({
      date: today,
      completed_items: [...next],
      priority_items: [...priority],
    })
  }

  const doneCount = CHECKLIST_ITEMS.filter((i) => done.has(i.id)).length

  return (
    <Card eyebrow="Daily checklist" title="Today’s cold-safety steps" action={<span className="text-sm font-semibold text-muted">{doneCount}/{CHECKLIST_ITEMS.length}</span>}>
      <ul className="space-y-2">
        {CHECKLIST_ITEMS.map((item) => {
          const checked = done.has(item.id)
          const isPriority = priority.has(item.id)
          return (
            <li key={item.id}>
              <label
                className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-base leading-snug transition ${
                  isPriority && !checked ? 'border-orange bg-orange/10' : 'border-line'
                }`}
              >
                <input
                  type="checkbox"
                  className="h-6 w-6 shrink-0 accent-[#E8834A]"
                  checked={checked}
                  onChange={() => toggle(item.id)}
                />
                <span className={checked ? 'text-muted line-through' : ''}>{item.label}</span>
                {isPriority && !checked && <span className="ml-auto shrink-0 text-xs font-bold uppercase text-orange">Priority</span>}
              </label>
            </li>
          )
        })}
      </ul>
      {priorities && (
        <p className="mt-3 text-sm text-muted">Priority items follow today’s {priorities} cold-risk level.</p>
      )}
    </Card>
  )
}
