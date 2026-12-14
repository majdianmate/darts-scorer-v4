import { PageSpinner } from '../components/page-spinner'
import { AccountSection } from '../components/settings/account-section'
import { AppearanceSection } from '../components/settings/appearance-section'
import { DangerSection } from '../components/settings/danger-section'
import { SettingsHero } from '../components/settings/hero'
import { Section } from '../components/settings/layout'
import { PasswordSection } from '../components/settings/password-section'
import { ProfileSection } from '../components/settings/profile-section'
import { SectionIndex, type IndexEntry } from '../components/settings/section-index'
import { SessionsSection } from '../components/settings/sessions-section'
import '../components/settings/settings.css'
import { useCurrentUser } from '#/hooks/use-current-user'
import type { UserType } from '#/lib/auth.types'
import { REGISTERED_SECTIONS, buildSettingsSections, type SettingsEntry } from '../lib/settings-registry'

/** A beépített szekciók. A többi feature a saját szekcióját a `<feature>/settings.section.tsx` fájllal adja hozzá. */
const coreSections = (profile: UserType): SettingsEntry[] => [
  { id: 'profile', title: 'Profile', hint: 'How other players see you on the oche.', order: 10, render: () => <ProfileSection profile={profile} /> },
  { id: 'account', title: 'Account', hint: 'The boring-but-important bits behind your card.', order: 40, render: () => <AccountSection profile={profile} /> },
  { id: 'password', title: 'Password', hint: 'Change it like you change flights: often and with intent.', order: 50, render: () => <PasswordSection /> },
  { id: 'sessions', title: 'Sessions', hint: 'Left yourself logged in at the club bar? Fix it here.', order: 60, render: () => <SessionsSection /> },
  { id: 'appearance', title: 'Appearance', hint: 'Paint the board. Light, dark or let your device decide.', order: 70, render: () => <AppearanceSection /> },
  { id: 'danger', title: 'Danger zone', hint: 'No undo past this line. Read twice, throw once.', order: 100, danger: true, render: () => <DangerSection profile={profile} /> },
]

export function SettingsPage() {
  const { profile, isLoading } = useCurrentUser()
  if (isLoading || !profile) return <PageSpinner />

  const sections = buildSettingsSections(coreSections(profile), REGISTERED_SECTIONS)
  const index: IndexEntry[] = sections.map((s) => ({ id: s.id, n: s.n, label: s.title, danger: s.danger }))

  return (
    <div className="st w-full min-w-0 max-w-5xl space-y-10 px-6">
      <SettingsHero />
      <div className="grid gap-10 lg:grid-cols-[190px_minmax(0,1fr)]">
        <SectionIndex entries={index} />
        <div className="min-w-0 space-y-16 pb-24">
          {sections.map((s) => (
            <Section key={s.id} id={s.id} n={s.n} title={s.title} hint={s.hint} delay={s.delay}>
              {s.render()}
            </Section>
          ))}
        </div>
      </div>
    </div>
  )
}