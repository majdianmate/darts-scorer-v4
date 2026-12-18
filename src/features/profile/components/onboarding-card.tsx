import '#/styles/onboarding.css'
import { presetSvg } from '../lib/avatar-presets'

const initial = (name: string) => name.trim()[0]?.toUpperCase() || '?'

interface OnboardingCardProps {
  name: string
  username: string
  photo: string | null
  preset: string | null
}

/** Élő játékoskártya: minden lépésben frissül, ahogy a felhasználó választ. */
export function OnboardingCard({ name, username, photo, preset }: OnboardingCardProps) {
  const shown = name.trim()
  return (
    <div className="au-pcard">
      <div className="au-pcard-head au-label">
        <span>Player card</span>
        <span>No. 180</span>
      </div>
      <div className="au-pcard-body">
        <div className="au-pcard-avatar au-display">
          {photo ? (
            <img src={photo} alt="" />
          ) : preset ? (
            <svg viewBox="0 0 100 100" aria-hidden dangerouslySetInnerHTML={{ __html: presetSvg(preset) }} />
          ) : (
            initial(shown)
          )}
        </div>
        <div className="min-w-0">
          <div className="au-pcard-name au-display" data-empty={shown ? undefined : ''}>
            {shown || 'Your name'}
          </div>
          <div className="au-pcard-user">@{username.trim() || 'username'}</div>
        </div>
      </div>
    </div>
  )
}