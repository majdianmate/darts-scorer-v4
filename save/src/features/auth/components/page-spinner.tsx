export function PageSpinner({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div role="status" className={`flex items-center justify-center ${fullScreen ? 'min-h-screen' : 'min-h-[40vh]'}`}>
      <span className="size-8 animate-spin rounded-full border-2 border-border border-t-primary" />
      <span className="sr-only">Loading</span>
    </div>
  )
}
