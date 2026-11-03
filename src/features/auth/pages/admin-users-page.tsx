import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { Skeleton } from '#/components/ui/skeleton'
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
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!users) return []
    if (!q) return users
    return users.filter((u) => [u.name, u.displayName, u.username, u.email].some((v) => v.toLowerCase().includes(q)))
  }, [users, query])

  if (error) return <FormAlert message={error.message} />

  const verified = users?.filter((u) => u.isVerified).length ?? 0
  const admins = users?.filter((u) => u.isAdmin).length ?? 0

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
        <p className="text-muted-foreground">
          {users ? `${users.length} in total, ${verified} verified, ${admins} with admin access` : 'Loading users…'}
        </p>
      </header>

      <div className="relative max-w-sm">
        <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, username or email"
          aria-label="Search users"
          className="glass-input h-11 rounded-full pl-9"
        />
      </div>

      {setAdmin.error && <FormAlert message={setAdmin.error.message} />}

      <div className="glass overflow-hidden rounded-3xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Access</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-9 w-full" />
                  </TableCell>
                </TableRow>
              ))}

            {!isPending && filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {query ? `No users match "${query}".` : 'There are no users yet.'}
                </TableCell>
              </TableRow>
            )}

            {filtered.map((u) => {
              const isMe = u.id === me?.id
              const rowPending = setAdmin.isPending && setAdmin.variables?.userId === u.id
              return (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{u.displayName}</p>
                        <p className="truncate text-xs text-muted-foreground">@{u.username}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {u.isAdmin && <Badge>Admin</Badge>}
                      <Badge variant={u.isVerified ? 'secondary' : 'outline'}>
                        {u.isVerified ? 'Verified' : 'Not verified'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{u.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="glass-pill rounded-full"
                      disabled={isMe || setAdmin.isPending}
                      title={isMe ? "You can't change your own access" : undefined}
                      onClick={() =>
                        setAdmin.mutate(
                          { userId: u.id, isAdmin: !u.isAdmin },
                          { onSuccess: () => toast.success(u.isAdmin ? 'Admin access removed' : 'Admin access granted') },
                        )
                      }
                    >
                      {rowPending ? 'Saving…' : u.isAdmin ? 'Remove admin' : 'Make admin'}
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
