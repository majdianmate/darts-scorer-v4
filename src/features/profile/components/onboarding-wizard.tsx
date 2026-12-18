import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Check, Upload } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react'
import '#/styles/onboarding.css'
import { useApiMutation } from '#/lib/api'
import { Button } from '#/components/button'
import { Field, FieldError, FormError } from '#/components/form/field'
import { usePoster } from '#/features/auth/lib/poster-store'
import { ProfileError } from '../errors/profile-error'
import { useUploadAvatar } from '../hooks/use-upload-avatar'
import { useUsernameAvailability } from '../hooks/use-username-availability'
import { AVATAR_PRESETS, presetToFile } from '../lib/avatar-presets'
import { AVATAR_TYPES, avatarFileProblem } from '../lib/avatar-file'
import type { Profile } from '../lib/profile'
import { profileKeys } from '../lib/profile'
import { onboardingSchema, type OnboardingInput } from '../lib/schemas'
import type { UsernameStatus } from '../lib/username-status'
import { finishOnboarding } from '../profile.service'
import { OnboardingCard } from './onboarding-card'

const TITLES = ["Who's throwing?", 'Pick your face', 'Ready?']
const BURST_COLORS = ['var(--orange)', 'var(--turquoise)', 'var(--smoke)', 'var(--dark-cyan)']

function Status({ s }: { s: UsernameStatus }) {
  if (s === 'checking')
    return (
      <span className="au-status au-label" data-s="checking">
        <span className="au-spinner" />
        Checking…
      </span>
    )
  if (s === 'available')
    return (
      <span className="au-status au-label" data-s="ok">
        <Check className="size-3" strokeWidth={4} />
        Available
      </span>
    )
  if (s === 'taken')
    return (
      <span className="au-status au-label" data-s="bad">
        Taken
      </span>
    )
  return null
}

/** Az onboarding 3 lépése: név és felhasználónév, profilkép, kész. A végén lezárja az onboardingot, feltölti a képet, és a főoldalra visz. */
export function OnboardingWizard({ profile }: { profile: Profile }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const upload = useUploadAvatar()
  // A hibát az űrlap maga mutatja (a mező alatt vagy a gomb fölött), ezért nincs külön toast.
  const complete = useApiMutation({
    fn: (data: OnboardingInput) => finishOnboarding({ data }),
    error: ProfileError,
    toastError: false,
  })

  const [step, setStep] = useState(0)
  const [displayName, setDisplayName] = useState(profile.displayName)
  const [username, setUsername] = useState(profile.username)
  const [touched, setTouched] = useState({ displayName: false, username: false })
  const [file, setFile] = useState<File | null>(null)
  const [preset, setPreset] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string>()
  const [over, setOver] = useState(false)
  const [submitError, setSubmitError] = useState<string>()
  const [usernameError, setUsernameError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [burst, setBurst] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  usePoster({
    word: `${step + 1}/3`,
    headline: 'Warm\nup.',
    stickers: [
      { text: 'Practice makes 180', tone: 'orange', pos: 'tl' },
      { text: 'Nice arrows', tone: 'smoke', pos: 'br' },
    ],
  })

  const availability = useUsernameAvailability(username, profile.username)
  const parsed = onboardingSchema.safeParse({ displayName, username })
  const fieldErrors = useMemo(() => {
    const out: { displayName?: string; username?: string } = {}
    if (!parsed.success) for (const i of parsed.error.issues) out[i.path[0] as 'displayName' | 'username'] ??= i.message
    return out
  }, [parsed])

  const photo = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo)
    },
    [photo],
  )

  const pickFile = (f: File | undefined) => {
    if (!f) return
    const problem = avatarFileProblem(f)
    if (problem) return setFileError(ProfileError.messages[problem])
    setFileError(undefined)
    setFile(f)
    setPreset(null)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    pickFile(e.dataTransfer.files[0])
  }

  const stepValid =
    step === 0 ? parsed.success && availability !== 'taken' && availability !== 'checking' : step === 1 ? Boolean(file || preset) : true

  const next = () => {
    setStep((s) => Math.min(2, s + 1))
    setSubmitError(undefined)
  }
  const back = () => {
    setStep((s) => Math.max(0, s - 1))
    setSubmitError(undefined)
  }

  const finish = async () => {
    if (!parsed.success) return
    setBusy(true)
    setSubmitError(undefined)
    setUsernameError(undefined)
    try {
      await complete.mutateAsync(parsed.data)
    } catch (e) {
      setBusy(false)
      const error = ProfileError.from(e)
      if (error.field === 'username') {
        setUsernameError(error.message)
        setStep(0)
        return
      }
      setSubmitError(error.message)
      return
    }
    // A profilkép nem kritikus: ha nem sikerül, a Beállításokban később újra megadható (a hibáról toast jelez).
    try {
      const avatar = file ?? (preset ? await presetToFile(preset) : null)
      if (avatar) await upload.mutateAsync(avatar)
    } catch {
      /* tovább */
    }
    // Megvárjuk a friss profilt: a kapu addig nem láthatja a régi (isOnboarded: false) állapotot, különben visszadobna ide.
    await queryClient.invalidateQueries({ queryKey: profileKeys.all })
    setBurst(true)
    setTimeout(() => void navigate({ to: '/', replace: true }), 750)
  }

  const showUsernameError =
    usernameError ?? (touched.username ? (fieldErrors.username ?? (availability === 'taken' ? 'That username is taken' : undefined)) : undefined)

  return (
    <section>
      <div className="au-steps-head au-label">
        <span>Step {step + 1}/3</span>
        <span>{TITLES[step]}</span>
      </div>
      <div className="au-steps" aria-hidden>
        {[0, 1, 2].map((i) => (
          <i key={i} data-s={i < step ? 'done' : i === step ? 'now' : undefined} />
        ))}
      </div>

      <div key={step} className="au-step-in">
        <h1 className="au-display au-title">{TITLES[step]}</h1>
        <OnboardingCard name={displayName} username={username} photo={photo} preset={preset} />

        {step === 0 && (
          <div className="au-card">
            <Field label="Display name" error={touched.displayName ? fieldErrors.displayName : undefined}>
              {(control) => (
                <input
                  {...control}
                  name="displayName"
                  autoComplete="nickname"
                  placeholder="The Power"
                  className="au-input"
                  value={displayName}
                  onChange={(e) => {
                    setDisplayName(e.target.value)
                    setTouched((t) => ({ ...t, displayName: true }))
                  }}
                />
              )}
            </Field>
            <Field label="Username" error={showUsernameError} hint="3–20 chars · a–z, 0–9 and _. Can't be changed later.">
              {(control) => (
                <>
                  <input
                    {...control}
                    name="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="the_power"
                    className="au-input"
                    data-pad="r"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value.toLowerCase())
                      setUsernameError(undefined)
                      setTouched((t) => ({ ...t, username: true }))
                    }}
                  />
                  {!showUsernameError && <Status s={availability} />}
                </>
              )}
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="au-card">
            <input
              ref={input}
              type="file"
              accept={AVATAR_TYPES.join(',')}
              className="hidden"
              onChange={(e) => {
                pickFile(e.target.files?.[0])
                e.target.value = ''
              }}
            />
            <button
              type="button"
              className="au-drop"
              data-over={over}
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(true)
              }}
              onDragLeave={() => setOver(false)}
              onDrop={onDrop}
            >
              <span className="au-drop-ico">
                <Upload className="size-5" strokeWidth={3} />
              </span>
              <span className="au-display au-drop-title">{file ? 'Swap the photo' : 'Drop a photo'}</span>
              <span className="au-drop-sub">{file ? file.name : 'or click to browse · PNG, JPG, WebP · 5 MB max'}</span>
            </button>
            {fileError && <FieldError>{fileError}</FieldError>}
            <p className="au-label mt-5">Or pick a face</p>
            <div className="au-faces">
              {AVATAR_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="au-face"
                  aria-label={p.label}
                  aria-pressed={preset === p.id}
                  onClick={() => {
                    setPreset(p.id)
                    setFile(null)
                    setFileError(undefined)
                  }}
                >
                  <svg viewBox="0 0 100 100" aria-hidden dangerouslySetInnerHTML={{ __html: p.inner }} />
                  {preset === p.id && (
                    <span className="au-face-check">
                      <Check className="size-7" strokeWidth={4} />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="relative">
            <p className="au-ready-text">Card's printed. Chalk's ready. All that's left is the first dart.</p>
            <FormError message={submitError} />
            <Button size="lg" loading={busy} disabled={busy} onClick={finish}>
              Let's play
            </Button>
            {burst && (
              <span className="au-burst" aria-hidden>
                {Array.from({ length: 16 }, (_, i) => {
                  const a = (i / 16) * Math.PI * 2
                  const d = 120 + (i % 3) * 40
                  return (
                    <i
                      key={i}
                      style={{
                        ['--x' as string]: `${Math.cos(a) * d}px`,
                        ['--y' as string]: `${Math.sin(a) * d}px`,
                        ['--r' as string]: `${i * 40}deg`,
                        ['--c' as string]: BURST_COLORS[i % 4],
                      }}
                    />
                  )
                })}
              </span>
            )}
          </div>
        )}

        <div className="au-nav">
          {step > 0 ? (
            <Button variant="secondary" auto size="sm" disabled={busy} onClick={back}>
              <ArrowLeft className="size-4" strokeWidth={3} />
              Back
            </Button>
          ) : (
            <span />
          )}
          {step === 1 && (
            <button type="button" className="au-link" onClick={next}>
              Skip for now
            </button>
          )}
          {step < 2 && (
            <Button
              auto
              className="au-nav-right"
              disabled={!stepValid}
              onClick={() => {
                if (step === 0) setTouched({ displayName: true, username: true })
                if (stepValid) next()
              }}
            >
              Next
              <ArrowRight className="size-4" strokeWidth={3} />
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}