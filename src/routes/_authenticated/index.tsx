import { createFileRoute } from '@tanstack/react-router'
import { Button } from '#/components/button'
import { useSession } from '#/hooks/use-session'
import { AuthError } from '#/features/auth/errors/auth-error'
import { notify } from '#/lib/notify'
import { signOut } from '#/features/auth.api'

export const Route = createFileRoute('/_authenticated/')({ component: Home })

/** Ideiglenes főoldal: azt mutatja, hogy a belépés működik. A valódi irányítópult később jön. */
function Home() {
  const navigate = Route.useNavigate()
  const session = useSession()

  const logOut = async () => {
    try {
      await signOut()
      await navigate({ to: '/sign-in' })
    } catch (error) {
      notify.error(AuthError.from(error).message)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="box-lg flex w-full max-w-md flex-col gap-4 bg-card p-8">
        <h1 className="display text-3xl">Darts Scorer</h1>
        <p className="font-bold text-muted-foreground">Signed in as {session.session?.user.email ?? '…'}</p>
        <Button variant="secondary" onClick={() => void logOut()}>
          Sign out
        </Button>
      </div>
    </main>
  )
}