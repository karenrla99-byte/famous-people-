/**
 * 대표 그림 → 5조각 퍼즐 (캔버스 클립 경로)
 *
 * 그림을 4:3 (1200×900) 으로 맞춘 뒤, 위 2조각·아래 3조각으로 나눈다.
 * 안쪽 경계에는 서로 맞물리는 볼록·오목 꼭지가 있다.
 *
 *   ┌──────P0──────┬──────P1──────┐
 *   ├────P2───┬────P3───┬────P4───┤
 *   └─────────┴─────────┴─────────┘
 */

export const PW = 1200
export const PH = 900

type Pt = [number, number]

export interface PuzzlePiece {
  id: number
  /** 원본 좌표 (PW×PH 기준) 의 조각 영역 */
  x: number
  y: number
  w: number
  h: number
  /** 조각 그림 (투명 배경 PNG) */
  src: string
  /** 원본 좌표의 외곽선 */
  outline: Pt[]
}

export interface PuzzleSet {
  pieces: PuzzlePiece[]
  /** 4:3으로 맞춘 전체 그림 */
  full: string
  /** 자동으로 만든 흐린 밑그림 윤곽 */
  sketch: string
  /** 조각 경계선 */
  lines: string
}

const R = PH * 0.075 // 꼭지 반지름

/** 꼭지: 경계선 위 (cx,cy) 에서 axis 방향으로 진행, normal 쪽으로 볼록 */
function knob(cx: number, cy: number, ax: number, ay: number, nx: number, ny: number): Pt[] {
  const neck = 0.45 * R
  const d = 1.1 * R
  const s = Math.sqrt(R * R - neck * neck)
  const a0 = Math.atan2(-s, -neck)
  const a1 = Math.atan2(-s, neck) - Math.PI * 2
  const pts: Pt[] = [[cx - ax * neck, cy - ay * neck]]
  const steps = 28
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps
    const u = R * Math.cos(a)
    const v = d + R * Math.sin(a)
    pts.push([cx + ax * u + nx * v, cy + ay * u + ny * v])
  }
  pts.push([cx + ax * neck, cy + ay * neck])
  return pts
}

/** 가로 경계 (왼→오) */
function hEdge(y: number, x0: number, x1: number, knobs: { x: number; dir: 1 | -1 }[] = []): Pt[] {
  const pts: Pt[] = [[x0, y]]
  for (const k of knobs) pts.push(...knob(k.x, y, 1, 0, 0, k.dir))
  pts.push([x1, y])
  return pts
}

/** 세로 경계 (위→아래) */
function vEdge(x: number, y0: number, y1: number, knobs: { y: number; dir: 1 | -1 }[] = []): Pt[] {
  const pts: Pt[] = [[x, y0]]
  for (const k of knobs) pts.push(...knob(x, k.y, 0, 1, k.dir, 0))
  pts.push([x, y1])
  return pts
}

const rev = (pts: Pt[]) => [...pts].reverse()

export function pieceOutlines(): Pt[][] {
  const X1 = PW / 3
  const X2 = PW / 2
  const X3 = (PW * 2) / 3
  const YM = PH / 2

  const S1 = hEdge(YM, 0, X1, [{ x: PW / 6, dir: 1 }])
  const S2 = hEdge(YM, X1, X2)
  const S3 = hEdge(YM, X2, X3)
  const S4 = hEdge(YM, X3, PW, [{ x: (PW * 5) / 6, dir: -1 }])
  const V1 = vEdge(X2, 0, YM, [{ y: PH / 4, dir: 1 }])
  const V2 = vEdge(X1, YM, PH, [{ y: (PH * 3) / 4, dir: -1 }])
  const V3 = vEdge(X3, YM, PH, [{ y: (PH * 3) / 4, dir: 1 }])

  return [
    // P0 위 왼쪽
    [[0, 0], ...V1, ...rev(S2), ...rev(S1)],
    // P1 위 오른쪽
    [[X2, 0], [PW, 0], [PW, YM], ...rev(S4), ...rev(S3), ...rev(V1)],
    // P2 아래 왼쪽
    [...S1, ...V2, [0, PH]],
    // P3 아래 가운데
    [...S2, ...S3, ...V3, ...rev(V2)],
    // P4 아래 오른쪽
    [...S4, [PW, PH], ...rev(V3)],
  ]
}

function tracePath(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)))
  ctx.closePath()
}

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('그림을 열 수 없어요'))
    img.src = url
  })
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

/** 4:3이 아니면 가운데를 잘라 PW×PH 로 맞춤 */
function normalize(img: HTMLImageElement): HTMLCanvasElement {
  const c = makeCanvas(PW, PH)
  const ctx = c.getContext('2d')!
  const ratio = PW / PH
  let sw = img.naturalWidth
  let sh = img.naturalHeight
  let sx = 0
  let sy = 0
  if (sw / sh > ratio) {
    sw = sh * ratio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = sw / ratio
    sy = (img.naturalHeight - sh) / 2
  }
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, PW, PH)
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, PW, PH)
  return c
}

/** 흐린 밑그림 윤곽: 소벨 경계 검출로 선만 남김 (회색, 투명 배경) */
function makeSketch(src: HTMLCanvasElement): string {
  const w = PW / 2
  const h = PH / 2
  const c = makeCanvas(w, h)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.drawImage(src, 0, 0, w, h)
  const data = ctx.getImageData(0, 0, w, h)
  const px = data.data
  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const a = px[i * 4 + 3] / 255
    // 투명 부분은 흰색으로 본다
    gray[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) * a + 255 * (1 - a)
  }
  const out = ctx.createImageData(w, h)
  const o = out.data
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x
      const gx =
        -gray[i - w - 1] - 2 * gray[i - 1] - gray[i + w - 1] + gray[i - w + 1] + 2 * gray[i + 1] + gray[i + w + 1]
      const gy =
        -gray[i - w - 1] - 2 * gray[i - w] - gray[i - w + 1] + gray[i + w - 1] + 2 * gray[i + w] + gray[i + w + 1]
      const mag = Math.min(255, Math.hypot(gx, gy) * 0.9)
      if (mag > 40) {
        o[i * 4] = 90
        o[i * 4 + 1] = 80
        o[i * 4 + 2] = 70
        o[i * 4 + 3] = mag
      }
    }
  }
  ctx.clearRect(0, 0, w, h)
  ctx.putImageData(out, 0, 0)
  return c.toDataURL('image/png')
}

function makeLines(outlines: Pt[][]): string {
  const c = makeCanvas(PW, PH)
  const ctx = c.getContext('2d')!
  ctx.lineWidth = 5
  ctx.setLineDash([18, 12])
  ctx.strokeStyle = 'rgba(120, 90, 60, 0.75)'
  for (const o of outlines) {
    tracePath(ctx, o)
    ctx.stroke()
  }
  return c.toDataURL('image/png')
}

/** 대표 그림으로 퍼즐 조각 만들기 */
export async function buildPuzzle(url: string): Promise<PuzzleSet> {
  const img = await loadImage(url)
  const base = normalize(img)
  const outlines = pieceOutlines()

  const pieces: PuzzlePiece[] = outlines.map((outline, id) => {
    const xs = outline.map((p) => p[0])
    const ys = outline.map((p) => p[1])
    const x = Math.max(0, Math.floor(Math.min(...xs)))
    const y = Math.max(0, Math.floor(Math.min(...ys)))
    const w = Math.min(PW, Math.ceil(Math.max(...xs))) - x
    const h = Math.min(PH, Math.ceil(Math.max(...ys))) - y
    const c = makeCanvas(w, h)
    const ctx = c.getContext('2d')!
    ctx.translate(-x, -y)
    tracePath(ctx, outline)
    ctx.save()
    ctx.clip()
    ctx.drawImage(base, 0, 0)
    ctx.restore()
    // 조각 테두리
    tracePath(ctx, outline)
    ctx.lineWidth = 4
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.stroke()
    ctx.lineWidth = 1.5
    ctx.strokeStyle = 'rgba(60, 40, 20, 0.6)'
    ctx.stroke()
    return { id, x, y, w, h, src: c.toDataURL('image/png'), outline }
  })

  return {
    pieces,
    full: base.toDataURL('image/png'),
    sketch: makeSketch(base),
    lines: makeLines(outlines),
  }
}
