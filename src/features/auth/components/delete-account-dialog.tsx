import { useState } from 'react'
import { Loader2, TriangleAlert } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { useDeleteAccount } from '../hooks/use-delete-account'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'

export function DeleteAccountDialog({ profile }: { profile: UserType }) {
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const { mutate, isPending, error, reset } = useDeleteAccount()

  const confirmed = confirmation === profile.username

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (isPending) return // törlés közben nem zárható be
        setOpen(next)
        if (!next) {
          setConfirmation('')
          reset()
        }
      }}
    >
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="rounded-full">Delete account</Button>
      </AlertDialogTrigger>

      <AlertDialogContent className="glass rounded-3xl">
        <AlertDialogHeader>
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <TriangleAlert aria-hidden className="h-6 w-6" />
          </div>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            Your profile and picture are removed for good. You can sign up again later with the same email, but this
            account can't be restored.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3">
          {error && <FormAlert message={error.message} />}
          <Label htmlFor="confirm-username">
            Type <span className="font-mono font-semibold">{profile.username}</span> to confirm
          </Label>
          <Input
            id="confirm-username"
            className="glass-input h-12"
            value={confirmation}
            autoComplete="off"
            onChange={(e) => setConfirmation(e.target.value)}
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Keep my account</AlertDialogCancel>
          {/* Sima Button, hogy hiba esetén ne záródjon be az ablak */}
          <Button variant="destructive" className="gap-2 rounded-full" disabled={!confirmed || isPending} onClick={() => mutate()}>
            {isPending && <Loader2 aria-hidden className="h-4 w-4 animate-spin" />}
            Delete account
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
