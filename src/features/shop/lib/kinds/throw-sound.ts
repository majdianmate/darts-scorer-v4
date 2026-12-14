import { defineKind } from './define-kind'

/** Dobás-hangok: a sima dobás után szólnak; a fájlok a `public/sounds/throw` alatt (kódból szintetizált saját hangok). */
export const throwSound = defineKind({
  type: 'throwSound',
  label: 'Throw sounds',
  singular: 'Throw sound',
  check: (r) => (/^\/sounds\/throw\/.+\.mp3$/.test(r.art.audio ?? '') ? undefined : 'a hangnak kell art.audio (/sounds/throw/<név>.mp3)'),
})
