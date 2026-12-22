import { useRef, useState, type PointerEvent } from 'react'

export interface DragGhost {
  id: string
  x: number
  y: number
}

interface Start {
  id: string
  x: number
  y: number
  moved: boolean
  /** 아래쪽 자동 스크롤: 조각 상자(화면 아래)를 한 번 벗어난 뒤에만 */
  armedDown: boolean
}

const MOVE_THRESHOLD = 10

/**
 * 포인터 이벤트로 끌어 놓기 + 탭 구분.
 * - 조금 움직이면 끌기: 놓은 자리의 [data-slot] 을 찾아 onDrop
 * - 거의 안 움직이면 탭: onTap (탭-탭 방식으로 넣기)
 * 전자칠판·태블릿 터치에서도 같은 코드로 동작한다 (조각에 touch-action: none 필요).
 */
export function useDrag(
  onDrop: (id: string, slot: string | null, x: number, y: number) => void,
  onTap: (id: string) => void,
  /** 화면 가장자리로 끌면 스크롤 (길어서 스크롤이 필요한 화면에서만) */
  autoScroll = false,
) {
  const start = useRef<Start | null>(null)
  const [ghost, setGhost] = useState<DragGhost | null>(null)
  const [overSlot, setOverSlot] = useState<string | null>(null)

  const slotAt = (x: number, y: number): string | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-slot]')
    return el?.dataset.slot ?? null
  }

  const bind = (id: string) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* 무시 */
      }
      start.current = { id, x: e.clientX, y: e.clientY, moved: false, armedDown: false }
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const s = start.current
      if (!s || s.id !== id) return
      if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) > MOVE_THRESHOLD) s.moved = true
      if (s.moved) {
        // 화면 위·아래 가장자리로 끌면 스크롤 (조각 상자에 가린 빈칸도 닿게)
        if (autoScroll) {
          const top = 140
          const bottom = window.innerHeight - 260
          if (e.clientY < bottom) s.armedDown = true
          if (e.clientY < top) window.scrollBy(0, -18)
          else if (s.armedDown && e.clientY > bottom) window.scrollBy(0, 18)
        }
        setGhost({ id, x: e.clientX, y: e.clientY })
        setOverSlot(slotAt(e.clientX, e.clientY))
      }
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const s = start.current
      start.current = null
      setGhost(null)
      setOverSlot(null)
      if (!s || s.id !== id) return
      if (s.moved) onDrop(id, slotAt(e.clientX, e.clientY), e.clientX, e.clientY)
      else onTap(id)
    },
    onPointerCancel: () => {
      start.current = null
      setGhost(null)
      setOverSlot(null)
    },
  })

  return { ghost, overSlot, bind }
}
