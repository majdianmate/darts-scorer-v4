import { useState } from 'react'
import { useDeleteAccount } from '../hooks/use-delete-account'
import type { UserType } from '../types/user.types'
import { FormAlert } from './form-alert'

/** Fióktörlés: először megerősítés a felhasználónév beírásával. */
export function DeleteAccountDialog({ profile }: { profile: UserType }) {
  const [open, setOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const { mutate, isPending, error } = useDeleteAccount()

  if (!open) {
    return (
      <button type="button" className="brut-sm brut-press rounded-xl bg-card font-bold h-10 px-4 text-sm text-destructive" onClick={() => setOpen(true)}>
        Delete account
      </button>
    )
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        This removes your profile and picture for good. Type <span className="font-mono text-foreground">{profile.username}</span> to confirm.
      </p>
      {error && <FormAlert message={error.message} />}
      <input
        className="brut-sm bg-card rounded-xl px-4 outline-none"
        value={confirmation}
        autoComplete="off"
        aria-label="Confirm username"
        onChange={(e) => setConfirmation(e.target.value)}
      />
      <div className="flex gap-3">
        <button
          type="button"
          className="h-10 rounded-xl bg-destructive text-white px-4 text-sm font-medium disabled:opacity-50"
          disabled={confirmation !== profile.username || isPending}
          onClick={() => mutate()}
        >
          {isPending ? 'Deleting…' : 'Delete forever'}
        </button>
        <button type="button" className="text-sm text-muted-foreground hover:text-foreground" disabled={isPending} onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
    </div>
  )
}
