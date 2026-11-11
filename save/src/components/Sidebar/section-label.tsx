/** "MENU ——" felirat. Összecsukva csak a kis vonal marad. */
export function SectionLabel({ children, collapsed }: { children: string; collapsed: boolean }) {
  return (
    <div className={`flex h-5 items-center gap-2 ${collapsed ? 'justify-center' : 'px-1'}`}>
      {!collapsed && <span className="sb-label text-muted-foreground">{children}</span>}
      <span aria-hidden className="h-[3px] w-5 bg-[var(--sb-ink)]" />
    </div>
  )
}
