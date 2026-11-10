import { useState, type ReactNode } from 'react'
import { AvatarUploader } from '../components/avatar-uploader'
import { DeleteAccountDialog } from '../components/delete-account-dialog'
import { NewPasswordForm } from '../components/new-password-form'
import { PageSpinner } from '../components/page-spinner'
import { ProfileForm } from '../components/profile-form'
import { useCurrentUser } from '../hooks/use-current-user'

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="brut rounded-2xl bg-card p-8">
      <h2 className="mb-5 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function SettingsPage() {
  const { profile, isLoading } = useCurrentUser()
  const [passwordFormKey, setPasswordFormKey] = useState(0)
  const [passwordSaved, setPasswordSaved] = useState(false)

  if (isLoading || !profile) return <PageSpinner />

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

      <Card title="Profile">
        <div className="space-y-6">
          <AvatarUploader profile={profile} />
          <ProfileForm profile={profile} />
        </div>
      </Card>

      <Card title="Password">
        <NewPasswordForm
          key={passwordFormKey}
          submitLabel="Change password"
          onSuccess={() => {
            setPasswordSaved(true)
            setPasswordFormKey((k) => k + 1) // kiürülnek a mezők
          }}
        />
        {passwordSaved && <p className="mt-3 text-sm text-muted-foreground">Password changed.</p>}
      </Card>

      <Card title="Danger zone">
        <DeleteAccountDialog profile={profile} />
      </Card>
    </div>
  )
}
