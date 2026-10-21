import { useState } from 'react'
import { toast } from 'sonner'
import { Separator } from '#/components/ui/separator'
import { Skeleton } from '#/components/ui/skeleton'
import { AvatarUploader } from '../components/avatar-uploader'
import { DeleteAccountDialog } from '../components/delete-account-dialog'
import { NewPasswordForm } from '../components/new-password-form'
import { ProfileForm } from '../components/profile-form'
import { SettingsSection } from '../components/settings-section'
import { useCurrentUser } from '../hooks/use-current-user'

export function SettingsPage() {
  const { profile, isLoading } = useCurrentUser()

  if (isLoading || !profile) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-40" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div>
      <header>
        <h1 className="font-display text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">
          Signed in as @{profile.username} ({profile.email})
        </p>
      </header>

      <Separator className="mt-6" />

      <SettingsSection title="Profile picture" description="Shown next to your name for other players.">
        <AvatarUploader profile={profile} />
      </SettingsSection>

      <Separator />

      <SettingsSection title="Profile" description="Your name and how it appears to others.">
        <ProfileForm profile={profile} />
      </SettingsSection>

      <Separator />

      <SettingsSection title="Password" description="Use a password you don't use anywhere else.">
        <PasswordSection />
      </SettingsSection>

      <Separator />

      <SettingsSection
        tone="danger"
        title="Delete account"
        description="Remove your account and all of its data."
      >
        <DeleteAccountDialog profile={profile} />
      </SettingsSection>
    </div>
  )
}


function PasswordSection() {
  const [formKey, setFormKey] = useState(0)
  return (
    <NewPasswordForm
      key={formKey}
      compact
      submitLabel="Change password"
      onSuccess={() => {
        toast.success('Password changed')
        setFormKey((k) => k + 1)
      }}
    />
  )
}
