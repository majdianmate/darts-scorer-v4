/** 3:1 arányú, középre vágott WebP banner (alapból 1500x500). */
export async function resizeToBanner(file: File, width = 1500, height = 500): Promise<Blob> {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    const targetRatio = width / height
    let sw = bitmap.width
    let sh = bitmap.height
    if (sw / sh > targetRatio) sw = sh * targetRatio
    else sh = sw / targetRatio
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not supported')
    ctx.drawImage(bitmap, (bitmap.width - sw) / 2, (bitmap.height - sh) / 2, sw, sh, 0, 0, width, height)
    bitmap.close()
    const encode = (type: string, q: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q))
    const webp = await encode('image/webp', 0.85)
    if (webp && webp.type === 'image/webp') return webp
    const jpeg = await encode('image/jpeg', 0.88) // egyes böngészők (adatvédelmi módban) nem tudnak WebP-t kódolni
    if (!jpeg) throw new Error('encode')
    return jpeg
  }