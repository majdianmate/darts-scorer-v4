import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="box bg-card p-8">
        <h1 className="display text-5xl">Darts Scorer</h1>
        <p className="mt-3 font-bold text-muted-foreground">v5 skeleton</p>
      </div>
    </main>
  )
}