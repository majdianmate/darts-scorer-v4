// features/auth/utils/resize-image.ts

/** Középre vágja négyzetre, és size×size méretű WebP-t készít belőle. */
export async function resizeToSquare(file: File, size = 512): Promise<Blob> {
    // imageOrientation: a telefonnal készített fotók forgatását is helyesen kezeli
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  
    const side = Math.min(bitmap.width, bitmap.height)
    const sx = (bitmap.width - side) / 2
    const sy = (bitmap.height - side) / 2
  
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
  
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas is not supported')
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size)
    bitmap.close()
  
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))),
        'image/webp',
        0.85,
      )
    })
  }