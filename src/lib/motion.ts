/**
 * 누를 때 움직임. 모양은 motion.css, 여기는 누른 순간에만 필요한 것.
 * 설정의 '움직임 줄이기'나 기기의 움직임 줄이기가 켜져 있으면 아무것도 움직이지 않는다.
 */

/** 카드를 고른 뒤 그림이 튀는 것을 보여 주고 넘어가는 시간 (0.3초를 넘기지 않는다) */
export const PICK_MS = 220

export function motionReduced(): boolean {
  return document.documentElement.dataset.motion === 'reduced'
}

const SKIP = '.piece, .puzzle-piece'

/** 모든 단추: 떼는 순간 통 튀어나오고, 단추 안 그림은 한 번 통통 튄다 */
export function installPressMotion(): () => void {
  const onClick = (e: MouseEvent) => {
    if (motionReduced() || !(e.target instanceof Element)) return
    const el = e.target.closest<HTMLElement>('button, a.real-link')
    if (!el || el.matches(SKIP) || el.matches(':disabled')) return
    el.animate?.([{ scale: '0.93' }, { scale: '1.04', offset: 0.6 }, { scale: '1' }], { duration: 150, easing: 'ease-out' })
    el.querySelector('.art-tile .art')?.animate?.(
      [{ translate: '0 0' }, { translate: '0 -14px', offset: 0.35 }, { translate: '0 0', offset: 0.65 }, { translate: '0 -5px', offset: 0.82 }, { translate: '0 0' }],
      { duration: 300, easing: 'ease-out' },
    )
  }
  document.addEventListener('click', onClick, true)
  return () => document.removeEventListener('click', onClick, true)
}

/** 얻은 조각이 고른 보기에서 진행 칸으로 날아간다. node 는 화면에 고정된(fixed) 요소 */
export function flyTo(node: HTMLElement, from: DOMRect, to: DOMRect): Animation | null {
  if (motionReduced() || !node.animate) return null
  const at = (r: DOMRect) => `${r.left + r.width / 2 - node.offsetWidth / 2}px ${r.top + r.height / 2 - node.offsetHeight / 2}px`
  return node.animate(
    [
      { translate: at(from), scale: '0.6', opacity: 1 },
      { translate: at(from), scale: '1.25', opacity: 1, offset: 0.25 },
      { translate: at(to), scale: '0.55', opacity: 1, offset: 0.95 },
      { translate: at(to), scale: '0.3', opacity: 0 },
    ],
    { duration: 600, easing: 'ease-in-out', fill: 'both' },
  )
}
