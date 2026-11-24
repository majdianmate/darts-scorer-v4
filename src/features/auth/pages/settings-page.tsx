import { PageSpinner } from '../components/page-spinner'
import { ScoreEntrySection } from '../components/settings/score-entry-section'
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
import { useCurrentUser } from '../hooks/use-current-user'

const INDEX: IndexEntry[] = [
  { id: 'profile', n: '01', label: 'Profile' },
  { id: 'account', n: '02', label: 'Account' },
  { id: 'password', n: '03', label: 'Password' },
  { id: 'sessions', n: '04', label: 'Sessions' },
  { id: 'score_entry', n: '05', label: 'Score Entry' },
  { id: 'appearance', n: '06', label: 'Appearance' },
  { id: 'danger', n: '07', label: 'Danger zone', danger: true },
]

export function SettingsPage() {
  const { profile, isLoading } = useCurrentUser()
  if (isLoading || !profile) return <PageSpinner />

  return (
    <div className="st w-full min-w-0 max-w-5xl space-y-10 px-6">
      <SettingsHero />
      <div className="grid gap-10 lg:grid-cols-[190px_minmax(0,1fr)]">
        <SectionIndex entries={INDEX} />
        <div className="min-w-0 space-y-16 pb-24">
          <Section id="profile" n="01" title="Profile" hint="How other players see you on the oche."><ProfileSection profile={profile} /></Section>
          <Section id="account" n="02" title="Account" hint="The boring-but-important bits behind your card." delay={60}><AccountSection profile={profile} /></Section>
          <Section id="password" n="03" title="Password" hint="Change it like you change flights: often and with intent." delay={120}><PasswordSection /></Section>
          <Section id="sessions" n="04" title="Sessions" hint="Left yourself logged in at the club bar? Fix it here." delay={180}><SessionsSection /></Section>
          <Section id="score_entry" n="05" title="Score Entry" hint="Paint the board. Light, dark or let your device decide." delay={240}><ScoreEntrySection /></Section>
          <Section id="appearance" n="05" title="Appearance" hint="Paint the board. Light, dark or let your device decide." delay={300}><AppearanceSection /></Section>
          <Section id="danger" n="06" title="Danger zone" hint="No undo past this line. Read twice, throw once." delay={360}><DangerSection profile={profile} /></Section>
        </div>
      </div>
    </div>
  )
}
