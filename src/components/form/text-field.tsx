import type { InputHTMLAttributes, ReactNode } from 'react'
import { cn } from '#/lib/utils'
import { Field } from './field'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: ReactNode
  aside?: ReactNode
}

/** Egysoros szövegmező címkével és hibával. Az `{...form.register('név')}` közvetlenül ráteríthető. */
export function TextField({ label, error, hint, aside, className, ...input }: TextFieldProps) {
  return (
    <Field label={label} error={error} hint={hint} aside={aside}>
      {(control) => <input {...control} {...input} className={cn('au-input', className)} />}
    </Field>
  )
}