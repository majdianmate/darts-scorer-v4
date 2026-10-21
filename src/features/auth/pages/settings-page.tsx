// features/auth/pages/settings-page.tsx
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { NewPasswordForm } from '../components/new-password-form'
import { ProfileForm } from '../components/profile-form'
import { useCurrentUser } from '../hooks/use-current-user'
import { AvatarUploader } from '../components/avatar-uploader'
import { DeleteAccountDialog } from '../components/delete-account-dialog'

export function SettingsPage() {
  const { profile, isLoading } = useCurrentUser()
  const [passwordFormKey, setPasswordFormKey] = useState(0) // siker után kiüríti a mezőket

  if (isLoading || !profile) {
    return (
      <Loader2 className="m-6 h-8 w-8 animate-spin text-muted-foreground" />
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile picture</CardTitle>
        </CardHeader>
        <CardContent>
          <AvatarUploader profile={profile} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            @{profile.username} · {profile.email}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <NewPasswordForm
            key={passwordFormKey}
            submitLabel="Change password"
            onSuccess={() => {
              toast.success('Password updated')
              setPasswordFormKey((k) => k + 1)
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
          <CardDescription>
            Permanently delete your account and all of its data.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DeleteAccountDialog profile={profile} />
        </CardContent>
      </Card>
    </div>
  )
}
