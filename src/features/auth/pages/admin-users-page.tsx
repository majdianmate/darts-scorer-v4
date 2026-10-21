// features/auth/pages/admin-users-page.tsx
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '#/components/ui/table'
import { FormAlert } from '../components/form-alert'
import { UserAvatar } from '../components/user-avatar'
import { useAdminUsers } from '../hooks/use-admin-users'
import { useCurrentUser } from '../hooks/use-current-user'
import { useSetUserAdmin } from '../hooks/use-set-user-admin'

export function AdminUsersPage() {
  const { profile: me } = useCurrentUser()
  const { data: users, isPending, error } = useAdminUsers()
  const setAdmin = useSetUserAdmin()

  if (isPending) return <Loader2 className="m-6 h-8 w-8 animate-spin text-muted-foreground" />
  if (error) return <div className="p-6"><FormAlert message={error.message} /></div>

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Users ({users.length})</h1>
      {setAdmin.error && <FormAlert message={setAdmin.error.message} />}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <UserAvatar user={u} />
                  <div>
                    <p className="font-medium">{u.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{u.username}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell>{u.email}</TableCell>
              <TableCell className="space-x-1">
                {u.isAdmin && <Badge>Admin</Badge>}
                <Badge variant={u.isVerified ? 'secondary' : 'outline'}>
                  {u.isVerified ? 'Verified' : 'Unverified'}
                </Badge>
              </TableCell>
              <TableCell>{u.createdAt.toLocaleDateString()}</TableCell>
              <TableCell className="text-right">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={u.id === me?.id || setAdmin.isPending}
                  onClick={() =>
                    setAdmin.mutate(
                      { userId: u.id, isAdmin: !u.isAdmin },
                      { onSuccess: () => toast.success('Updated') },
                    )
                  }
                >
                  {u.isAdmin ? 'Remove admin' : 'Make admin'}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}