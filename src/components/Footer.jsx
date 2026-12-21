import { FOOTER_TEXT } from '../lib/content'

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-line pt-4 text-sm leading-relaxed text-muted">
      <p>{FOOTER_TEXT}</p>
    </footer>
  )
}
