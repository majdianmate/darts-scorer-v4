import { Volume2, VolumeX } from 'lucide-react'
import { cn } from '#/lib/utils'
import { setMuted, useSoundMuted } from '../lib/sound'

/** Hang be / ki kapcsoló (a meccs oldal fejlécében): a dobás-hangokat némítja ezen az eszközön. */
export function SoundToggle() {
  const muted = useSoundMuted()
  return (
    <button
      type="button"
      onClick={() => setMuted(!muted)}
      aria-pressed={muted}
      aria-label={muted ? 'Turn sounds on' : 'Mute sounds'}
      title={muted ? 'Sounds are off' : 'Sounds are on'}
      className={cn('mt-box-sm mt-press inline-flex items-center gap-2 px-3 py-2 text-sm font-black uppercase', muted ? 'bg-card text-muted-foreground' : 'bg-card text-foreground')}
    >
      {muted ? <VolumeX className="size-4" strokeWidth={3} /> : <Volume2 className="size-4" strokeWidth={3} />}
      <span className="sr-only sm:not-sr-only">{muted ? 'Off' : 'Sound'}</span>
    </button>
  )
}
