/** 소개서 → PNG·PDF 저장, 보내기(Web Share) */

async function waitImages(node: HTMLElement) {
  const imgs = Array.from(node.querySelectorAll('img'))
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth > 0 ? Promise.resolve() : img.decode().catch(() => undefined),
    ),
  )
}

/** 화면 밖에 그려 둔 원래 크기(1122×793) 소개서 → PNG Blob */
export async function nodeToPng(node: HTMLElement, pixelRatio = 2): Promise<Blob> {
  await waitImages(node)
  const { toBlob } = await import('html-to-image')
  const blob = await toBlob(node, { pixelRatio, cacheBust: false, backgroundColor: '#ffffff' })
  if (!blob) throw new Error('그림으로 바꾸지 못했어요')
  return blob
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}

/** PNG → JPEG data URL (PDF 파일 크기를 줄이려고: PNG 그대로 넣으면 20MB 넘게 커짐) */
async function pngToJpegDataUrl(png: Blob, quality = 0.9): Promise<string> {
  const bmp = await createImageBitmap(png)
  const c = document.createElement('canvas')
  c.width = bmp.width
  c.height = bmp.height
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, 0, 0)
  bmp.close()
  return c.toDataURL('image/jpeg', quality)
}

/** PNG 여러 장 → A4 가로 PDF */
export async function pngsToPdf(pngs: Blob[]): Promise<Blob> {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  for (let i = 0; i < pngs.length; i++) {
    if (i > 0) pdf.addPage('a4', 'landscape')
    pdf.addImage(await pngToJpegDataUrl(pngs[i]), 'JPEG', 0, 0, 297, 210)
  }
  return pdf.output('blob')
}

export function canShareFiles(): boolean {
  try {
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'x.png', { type: 'image/png' })
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files: [probe] })
  } catch {
    return false
  }
}

/** 공유창 열기 (패들릿·클래스룸·메일 등 기기에 있는 앱으로 보내기) */
export async function shareFiles(files: File[], title: string): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!canShareFiles() || !navigator.canShare?.({ files })) return 'unsupported'
  try {
    await navigator.share({ files, title })
    return 'shared'
  } catch {
    return 'cancelled'
  }
}

/** 파일 이름에 못 쓰는 글자 빼기 */
export function safeName(s: string): string {
  return s.replace(/[\\/:*?"<>|]+/g, '').trim() || '소개서'
}

export function today(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
