// src/routes/_auth/forgot-password.tsx  (vendég oldal, az _auth layout alatt)
import { createFileRoute } from '@tanstack/react-router'
import { ForgotPasswordPage } from '#/features/auth/pages/forgot-password-page'

export const Route = createFileRoute('/_auth/forgot-password')({
  component: ForgotPasswordPage,
})