// src/routes/sign-up.tsx
import { createFileRoute } from '@tanstack/react-router'
import { SignUpPage } from '#/features/auth/pages/sign-up-page'

export const Route = createFileRoute('/_auth/sign-up')({
    component: () => (
      <div className="flex min-h-screen items-center justify-center p-4">
        <SignUpPage />
      </div>
    ),
  })