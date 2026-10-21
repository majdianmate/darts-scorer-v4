// features/auth/components/delete-account-dialog.tsx
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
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
import type { UserType } from '../types/auth.types'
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
        <Button variant="destructive">Delete account</Button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete your account?</AlertDialogTitle>
          <AlertDialogDescription>
            This permanently deletes your account, profile and picture. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="space-y-3">
          {error && <FormAlert message={error.message} />}
          <Label htmlFor="confirm-username">
            Type <span className="font-mono font-semibold">{profile.username}</span> to confirm
          </Label>
          <Input
            id="confirm-username"
            value={confirmation}
            autoComplete="off"
            onChange={(e) => setConfirmation(e.target.value)}
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          {/* Sima Button, hogy a hiba esetén ne záródjon be az ablak */}
          <Button variant="destructive" disabled={!confirmed || isPending} onClick={() => mutate()}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Delete permanently
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}