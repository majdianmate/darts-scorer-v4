import { useCallback, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { z } from 'zod'
import { splitSubmitError, validateForm, type FieldErrors } from '#/lib/form'

interface Options<S extends z.ZodType> {
  /** Az űrlap kezdőértékei (minden mezőé, ami a sémában van). */
  defaultValues: z.input<S>
  /** A beküldés: csak érvényes, megtisztított adattal hívódik. Ha hibát dob, az űrlap kiírja (mező alá, ha a hibának van `field`-je). */
  onSubmit: (data: z.output<S>) => Promise<unknown> | unknown
}

/**
 * ŰRLAPKEZELŐ A ZOD-SÉMÁHOZ (react-hook-form nélkül, a séma az egyetlen szabályforrás).
 *
 *   const form = useZodForm(signInSchema, { defaultValues: { email: '', password: '' }, onSubmit: signIn })
 *   <form onSubmit={form.handleSubmit}>
 *     <input {...form.register('email')} />
 *     {form.errors.email}
 *   </form>
 *
 * A mező szerkesztésekor a hibája eltűnik; beküldéskor a séma ellenőriz, és az első hibás mező hibái megjelennek.
 */
export function useZodForm<S extends z.ZodType>(schema: S, { defaultValues, onSubmit }: Options<S>) {
  type Values = Record<string, unknown> & z.input<S>
  const [values, setValues] = useState<Values>(defaultValues as Values)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const submittingRef = useRef(false) // dupla kattintás ellen: a state csak a következő renderben frissül

  const setValue = useCallback((name: keyof Values & string, value: unknown) => {
    setValues((v: Values) => ({ ...v, [name]: value }))
    setErrors((e) => {
      if (!(name in e)) return e
      const { [name]: _removed, ...rest } = e
      return rest
    })
    setFormError(null)
  }, [])

  /** Egy beviteli mező bekötése: `<input {...form.register('email')} />`. */
  const register = (name: keyof Values & string) => ({
    name,
    value: (values[name] ?? '') as string,
    onChange: (e: ChangeEvent<HTMLInputElement>) => setValue(name, e.target.value),
  })

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault()
    if (submittingRef.current) return
    const check = validateForm(schema, values)
    if (!check.ok) {
      setErrors(check.errors)
      setFormError(null)
      return
    }
    submittingRef.current = true
    setSubmitting(true)
    setErrors({})
    setFormError(null)
    try {
      await onSubmit(check.data)
    } catch (error) {
      const { field, message } = splitSubmitError(error)
      if (field) setErrors({ [field]: message })
      else setFormError(message)
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  return { values, errors, formError, submitting, register, setValue, handleSubmit }
}