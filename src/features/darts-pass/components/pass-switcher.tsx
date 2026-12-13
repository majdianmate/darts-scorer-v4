import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import '../darts-pass.css'
import { PASSES, PASS_IDS, type PassId } from '../lib/passes'

/** A pass neve a fejlécben, kattintásra a passok listája: innen lehet másik passra váltani. Új pass a regiszterbe kerülve ide magától bekerül. */
export function PassSwitcher({ current, onSelect }: { current: PassId; onSelect: (id: PassId) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDoc = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDoc)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <p className="dp-accent-text font-mono text-[10px] font-black uppercase tracking-widest max-md:hidden">Pass</p>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="cl-display flex items-center gap-2 text-3xl text-white md:text-5xl" style={{ lineHeight: 1 }}>
        {PASSES[current].name}
        <ChevronDown className={`size-5 shrink-0 transition-transform md:size-7 ${open ? 'rotate-180' : ''}`} strokeWidth={3} />
      </button>
      {open && (
        <ul role="listbox" className="mt-box-sm absolute left-0 top-full z-30 mt-2 min-w-60 bg-card text-foreground">
          {PASS_IDS.map((id) => (
            <li key={id} role="option" aria-selected={id === current}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  if (id !== current) onSelect(id)
                }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm font-black uppercase hover:bg-muted"
              >
                <span className="size-3.5 shrink-0 border-2 border-[#0B1220]" style={{ background: PASSES[id].theme.accent }} />
                <span className="flex-1">{PASSES[id].name}</span>
                {id === current && <Check className="size-4" strokeWidth={4} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}