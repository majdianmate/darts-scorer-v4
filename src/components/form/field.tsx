import { AlertTriangle } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import '#/styles/au.css'

interface FieldProps {
  label: string
  /** A mező hibája (a `useZodForm` `errors`-éból). Ha van, a súgó helyett ez látszik. */
  error?: string
  hint?: ReactNode
  /** A címke melletti jobb oldali elem (pl. "Forgot password?" link). */
  aside?: ReactNode
  /** A beviteli elem(ek): megkapják az id-t és az aria-tulajdonságokat, hogy a címke és a hiba a képernyőolvasónak is összekötött legyen. */
  children: (control: { id: string; 'aria-invalid': boolean; 'aria-describedby': string | undefined }) => ReactNode
}

/** CÍMKE + MEZŐ + HIBA/SÚGÓ (plakát-stílus). A beviteli elemet a gyerek-függvény rajzolja, a többit ez adja. */
export function Field({ label, error, hint, aside, children }: FieldProps) {
  const id = useId()
  const noteId = `${id}-note`
  const hasNote = Boolean(error ?? hint)
  return (
    <div className="au-field">
      <div className="au-field-head">
        <label htmlFor={id} className="au-label au-field-label">
          {label}
        </label>
        {aside}
      </div>
      <div className="au-input-wrap">{children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': hasNote ? noteId : undefined })}</div>
      {error ? <FieldError id={noteId}>{error}</FieldError> : hint ? <p id={noteId} className="au-hint">{hint}</p> : null}
    </div>
  )
}

/** Hibamatrica a mező alatt. */
export function FieldError({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} role="alert" className="au-err">
      <AlertTriangle className="size-3.5" strokeWidth={3} aria-hidden />
      {children}
    </p>
  )
}

/** Az egész űrlap hibája (nem egy mezőhöz kötött), pl. "Invalid email or password.". A gyerekek (pl. egy gomb) az üzenet alatt jelennek meg. */
export function FormError({ message, children }: { message: string | null | undefined; children?: ReactNode }) {
  if (!message) return null
  return (
    <div role="alert" className="au-alert">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" strokeWidth={3} aria-hidden />
      <div className="space-y-2">
        <p>{message}</p>
        {children}
      </div>
    </div>
  )
}