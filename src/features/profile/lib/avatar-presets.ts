/** 8 lapos, geometrikus profilkép a palettából. A tartalom 100x100-as SVG; rögzített színek. */
const J = '#1F2937', T = '#2DD4BF', O = '#F59E0B', S = '#F5F5F5', D = '#0D9488'

export interface AvatarPreset {
  id: string
  label: string
  inner: string
}

export const AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'bull', label: 'Bullseye', inner: `<rect width="100" height="100" fill="${O}"/><circle cx="50" cy="50" r="34" fill="${J}"/><circle cx="50" cy="50" r="24" fill="${S}"/><circle cx="50" cy="50" r="11" fill="${T}"/>` },
  { id: 'split', label: 'Split', inner: `<rect width="100" height="100" fill="${J}"/><path d="M0 100 L100 0 L100 100 Z" fill="${T}"/><circle cx="68" cy="68" r="9" fill="${O}"/>` },
  { id: 'stripes', label: 'Stripes', inner: `<rect width="100" height="100" fill="${J}"/>${[8, 30, 52, 74].map((y) => `<rect y="${y}" width="100" height="14" fill="${T}"/>`).join('')}` },
  { id: 'peak', label: 'Peak', inner: `<rect width="100" height="100" fill="${J}"/><path d="M50 22 L84 82 L16 82 Z" fill="${O}"/><circle cx="72" cy="28" r="9" fill="${T}"/>` },
  { id: 'quad', label: 'Quarters', inner: `<rect width="100" height="100" fill="${S}"/><rect x="50" width="50" height="50" fill="${O}"/><rect y="50" width="50" height="50" fill="${T}"/><rect x="50" y="50" width="50" height="50" fill="${J}"/>` },
  { id: 'moon', label: 'Half moon', inner: `<rect width="100" height="100" fill="${T}"/><path d="M50 14 A36 36 0 0 0 50 86 Z" fill="${J}"/><circle cx="66" cy="40" r="7" fill="${S}"/>` },
  { id: 'plus', label: 'Plus', inner: `<rect width="100" height="100" fill="${O}"/><rect x="38" y="14" width="24" height="72" fill="${J}"/><rect x="14" y="38" width="72" height="24" fill="${J}"/><rect x="43" y="43" width="14" height="14" fill="${S}"/>` },
  { id: 'diamond', label: 'Diamond', inner: `<rect width="100" height="100" fill="${S}"/><path d="M50 8 L92 50 L50 92 L8 50 Z" fill="${D}"/><path d="M50 30 L70 50 L50 70 L30 50 Z" fill="${J}"/>` },
]

export const presetSvg = (id: string): string => AVATAR_PRESETS.find((p) => p.id === id)?.inner ?? ''

/** A kiválasztott arcból PNG fájl (a profilkép-feltöltés ezt méretezi és tölti fel). Csak a böngészőben fut. */
export async function presetToFile(id: string): Promise<File> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">${presetSvg(id)}</svg>`
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 512
    canvas.getContext('2d')!.drawImage(img, 0, 0, 512, 512)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode'))), 'image/png'))
    return new File([blob], `${id}.png`, { type: 'image/png' })
  } finally {
    URL.revokeObjectURL(url)
  }
}