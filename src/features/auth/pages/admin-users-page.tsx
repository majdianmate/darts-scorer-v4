import { FormAlert } from '../components/form-alert'
import { PageSpinner } from '../components/page-spinner'
import { UserAvatar } from '../components/user-avatar'
import { useAdminUsers } from '../hooks/use-admin-users'
import { useCurrentUser } from '../../../hooks/use-current-user'
import { useSetUserAdmin } from '../hooks/use-set-user-admin'

export function AdminUsersPage() {
  const { profile: me } = useCurrentUser()
  const { data: users, isPending, error } = useAdminUsers()
  const setAdmin = useSetUserAdmin()

  if (error) return <FormAlert message={error.message} />
  if (isPending) return <PageSpinner />

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
      {setAdmin.error && <FormAlert message={setAdmin.error.message} />}

      <div className="brut overflow-hidden rounded-2xl bg-card">
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-5 py-3 font-medium">User</th>
              <th className="px-5 py-3 font-medium">Email</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 text-right font-medium">Admin</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-border/50 last:border-0">
                <td className="px-5 py-3">
                  <span className="flex items-center gap-3">
                    <UserAvatar user={u} />
                    <span>
                      {u.displayName} <span className="text-muted-foreground">@{u.username}</span>
                    </span>
                  </span>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-5 py-3 text-muted-foreground">{u.isVerified ? 'Verified' : 'Not verified'}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    className="brut-sm brut-press rounded-xl bg-card font-bold h-8 px-3 text-xs"
                    disabled={u.id === me?.id || setAdmin.isPending}
                    onClick={() => setAdmin.mutate({ userId: u.id, isAdmin: !u.isAdmin })}
                  >
                    {u.isAdmin ? 'Remove admin' : 'Make admin'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
