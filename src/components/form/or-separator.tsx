import '#/styles/au.css'

/** Vékony "— or —" elválasztó két bejelentkezési mód között. */
export function OrSeparator() {
  return (
    <div role="separator" className="au-or">
      <span className="au-label">or</span>
    </div>
  )
}