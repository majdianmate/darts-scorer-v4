// features/auth/hooks/use-zod-form.ts
import { useState, type ChangeEvent } from 'react'
import type { z } from 'zod'

type Errors<T> = Partial<Record<keyof T & string, string>>

export function useZodForm<T extends Record<string, string>, O>(
  schema: z.ZodType<O>,
  initialValues: T,
) {
  const [values, setValues] = useState<T>(initialValues)
  const [errors, setErrors] = useState<Errors<T>>({})

  const setFieldError = (name: keyof T & string, message: string) =>
    setErrors((e) => ({ ...e, [name]: message }))

  /** Visszaadja a feldolgozott adatot (trim, kisbetű), vagy null-t és kitölti a hibákat */
  const validate = (): O | null => {
    const result = schema.safeParse(values)
    if (result.success) {
      setErrors({})
      return result.data
    }
    const next: Errors<T> = {}
    for (const issue of result.error.issues) {
      const key = String(issue.path[0]) as keyof T & string
      if (!next[key]) next[key] = issue.message
    }
    setErrors(next)
    return null
  }

  /** Mezőre szórható: <TextField label="..." {...form.field('email')} /> */
  const field = (name: keyof T & string) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      setValues((v) => ({ ...v, [name]: e.target.value }))
      setErrors((er) => ({ ...er, [name]: undefined })) // gépeléskor eltűnik a hiba
    },
  })

  return { values, errors, field, setFieldError, validate }
}