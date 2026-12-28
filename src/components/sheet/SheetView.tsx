import { Pic } from '../Pic'
import type { CSSProperties, ReactNode } from 'react'
import { GROUPS, toGroups } from '../../data/people'
import { CHECK_MARKS, COLORS, fitSize, placedStickers, type SheetRender, type SheetSide } from '../../lib/sheets'
import { stickerById } from './stickers'

/** A4 가로 (96dpi 기준 297×210mm) */
export const PAGE_W = 1122
export const PAGE_H = 793

const COPYRIGHT = '© 2026 특수교사 은티 · @special_eun_t'

function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** 별·월계관 테두리 (border-image 로 반복) */
function borderStyle(border: string, color: string): CSSProperties {
  if (border === 'stars') {
    const st = (x: number, y: number) => {
      const pts: string[] = []
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 9 : 4
        const a = (Math.PI / 5) * i - Math.PI / 2
        pts.push(`${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`)
      }
      return `<polygon points="${pts.join(' ')}" fill="${color}"/>`
    }
    const cells = [11, 33, 55].flatMap((x) => [11, 33, 55].map((y) => st(x, y))).join('')
    return {
      borderStyle: 'solid',
      borderWidth: 22,
      borderColor: 'transparent',
      borderImage: `${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="66" height="66">${cells}</svg>`)} 22 round`,
    }
  }
  if (border === 'laurel') {
    // 월계관: 칸마다 잎 세 쌍, 모서리는 열매
    const leaves = (cx: number, cy: number, vertical: boolean) => {
      let out = vertical
        ? `<path d="M${cx} ${cy - 14}V${cy + 14}" stroke="${color}" stroke-width="2"/>`
        : `<path d="M${cx - 14} ${cy}H${cx + 14}" stroke="${color}" stroke-width="2"/>`
      for (const t of [-9, 0, 9]) {
        const [x, y] = vertical ? [cx, cy + t] : [cx + t, cy]
        const rot = vertical ? -35 : 55
        out +=
          `<ellipse cx="${vertical ? x - 5 : x}" cy="${vertical ? y : y - 5}" rx="3.2" ry="6.5" transform="rotate(${-rot} ${vertical ? x - 5 : x} ${vertical ? y : y - 5})" fill="${color}"/>` +
          `<ellipse cx="${vertical ? x + 5 : x}" cy="${vertical ? y : y + 5}" rx="3.2" ry="6.5" transform="rotate(${rot} ${vertical ? x + 5 : x} ${vertical ? y : y + 5})" fill="${color}"/>`
      }
      return out
    }
    const berry = (cx: number, cy: number) =>
      `<circle cx="${cx}" cy="${cy}" r="7" fill="${color}"/><circle cx="${cx - 2}" cy="${cy - 2}" r="2.2" fill="#fff" opacity="0.6"/>`
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84">` +
      berry(14, 14) + leaves(42, 14, false) + berry(70, 14) +
      leaves(14, 42, true) + leaves(70, 42, true) +
      berry(14, 70) + leaves(42, 70, false) + berry(70, 70) +
      `</svg>`
    return { borderStyle: 'solid', borderWidth: 28, borderColor: 'transparent', borderImage: `${svgUrl(svg)} 28 round` }
  }
  if (border === 'dashed') return { border: `6px dashed ${color}` }
  return { border: `6px solid ${color}` }
}

/** 이름 도장: 3글자까지 한 줄, 4글자는 2줄 */
function sealLines(name: string): string[] {
  const ch = [...name.replace(/\s+/g, '')].slice(0, 4)
  return ch.length === 4 ? [ch.slice(0, 2).join(''), ch.slice(2).join('')] : [ch.join('')]
}

function Stickers({ data, side }: { data: SheetRender; side: SheetSide }) {
  return (
    <>
      {placedStickers(data.decor)
        .filter((p) => p.side === side)
        .map((p) => {
          const st = stickerById(p.id)
          return st ? (
            <div key={p.key} className="sp-sticker" style={{ left: p.x - p.size / 2, top: p.y - p.size / 2, width: p.size, height: p.size }}>
              {st.svg}
            </div>
          ) : null
        })}
    </>
  )
}

function Photo({ data, className }: { data: SheetRender; className?: string }) {
  return (
    <figure className={`sp-photo ${className ?? ''}`}>
      <div className="sp-photo-box">
        {data.photoUrl ? (
          <img src={data.photoUrl} alt={`${data.name} 사진`} />
        ) : (
          <span className="sp-photo-emoji" aria-hidden>
            <Pic e={data.emoji} />
          </span>
        )}
      </div>
      {data.photoUrl && data.photoCredit && <figcaption>출처: {data.photoCredit}</figcaption>}
    </figure>
  )
}

function GroupDeco({ data }: { data: SheetRender }) {
  if (!data.decor.groupDeco) return null
  const g = GROUPS.find((gr) => gr.id === toGroups(data.groups)[0])
  if (!g) return null
  return (
    <span className="sp-group" title={g.name}>
      {g.emoji} {g.name}
    </span>
  )
}

function Info({ data, stars }: { data: SheetRender; stars?: boolean }) {
  return (
    <>
      <section className="sp-sec">
        <h3>
          <span className="sp-num">1</span> 기본 정보
        </h3>
        <dl className="sp-dl">
          <dt>이름</dt>
          <dd>{data.name}</dd>
          <dt>생년월일</dt>
          <dd>{data.birth}</dd>
          <dt>태어난 곳</dt>
          <dd>{data.birthPlace}</dd>
          <dt>직업</dt>
          <dd>{data.job}</dd>
        </dl>
      </section>
      <section className="sp-sec">
        <h3>
          <span className="sp-num">2</span> 이 인물이 한 일
        </h3>
        <p className="sp-text" style={{ fontSize: fitSize(data.deed, 30, 30) }}>
          {data.deed}
        </p>
      </section>
      <section className="sp-sec sp-great">
        <h3>
          <span className="sp-num">3</span> 내가 생각하는 멋진 점 {stars && <span className="sp-stars">★★★★★</span>}
        </h3>
        <p className="sp-text" style={{ fontSize: fitSize(data.great, 30, 26) }}>
          {data.great}
        </p>
      </section>
    </>
  )
}

function Page({ data, children, className, side = 'front' }: { data: SheetRender; children: ReactNode; className: string; side?: SheetSide }) {
  const c = COLORS[data.decor.color]
  return (
    <div
      className={`sp-page ${className}`}
      style={{ width: PAGE_W, height: PAGE_H, ['--c' as string]: c.main, ['--soft' as string]: c.soft }}
    >
      <div className="sp-frame" style={borderStyle(data.decor.border, c.main)}>
        {children}
      </div>
      <Stickers data={data} side={side} />
      <div className="sp-copy">{COPYRIGHT}</div>
    </div>
  )
}

/** 앞장: 소개서 */
export function SheetFront({ data }: { data: SheetRender }) {
  const t = data.decor.template
  if (t === 'magazine') {
    return (
      <Page data={data} className="tpl-magazine">
        <div className="mg-band">
          <span>우리나라를 빛낸 인물</span>
          <GroupDeco data={data} />
        </div>
        <div className="mg-name" style={{ fontSize: fitSize(data.name, 78, 6) }}>
          {data.name}
        </div>
        <div className="sp-body">
          <div className="mg-left">
            <Photo data={data} className="mg-photo" />
          </div>
          <div className="sp-info mg-info">
            <Info data={data} />
            <div className="sp-maker">만든 이: {data.maker}</div>
          </div>
        </div>
      </Page>
    )
  }
  if (t === 'card') {
    return (
      <Page data={data} className="tpl-card">
        <div className="cd-card">
          <div className="cd-top">
            <span className="cd-kicker">우리나라를 빛낸 인물</span>
            <GroupDeco data={data} />
          </div>
          <div className="cd-head">
            <div className="cd-name" style={{ fontSize: fitSize(data.name, 66, 6) }}>
              {data.name}
            </div>
            <div className="cd-seal" aria-hidden>
              {sealLines(data.name).map((l, i) => (
                <span key={i}>{l}</span>
              ))}
            </div>
          </div>
          <div className="sp-body">
            <Photo data={data} className="cd-photo" />
            <div className="sp-info">
              <Info data={data} stars />
              <div className="sp-maker">만든 이: {data.maker}</div>
            </div>
          </div>
        </div>
      </Page>
    )
  }
  // 신문
  return (
    <Page data={data} className="tpl-news">
      <div className="nw-mast">
        <div className="nw-title">빛나는 신문</div>
        <div className="nw-sub">
          <span>우리나라를 빛낸 인물</span>
          <GroupDeco data={data} />
          <span>만든 이: {data.maker}</span>
        </div>
      </div>
      <div className="nw-name" style={{ fontSize: fitSize(data.name, 76, 6) }}>
        {data.name}
      </div>
      <div className="sp-body">
        <Photo data={data} className="nw-photo" />
        <div className="sp-info nw-cols">
          <Info data={data} />
        </div>
      </div>
    </Page>
  )
}

/** 뒷장: 대표 그림 (색칠용이면 선그림) */
/** 수준 2 뒷장: 내가 찾은 것 (검색어, 출처 목록, 스스로 점검표) */
function FoundBack({ data }: { data: SheetRender }) {
  const f = data.found!
  return (
    <Page data={data} className="sp-found" side="back">
      <div className="fd-head">
        <span className="fd-title">🔎 내가 찾은 것</span>
        <span className="fd-name">{data.name}</span>
      </div>
      <div className="fd-cols">
        <div className="fd-col">
          <div className="fd-sec">
            <div className="fd-label">내가 만든 검색어</div>
            {f.queries.map((q, i) => (
              <div key={i} className="fd-query">
                🔍 {q}
              </div>
            ))}
          </div>
          <div className="fd-sec">
            <div className="fd-label">출처</div>
            <ol className="fd-sources">
              {f.sources.map((s, i) => (
                <li key={i}>
                  <b>{s.kind}</b> {s.line}
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className="fd-col">
          <div className="fd-sec">
            <div className="fd-label">스스로 점검표</div>
            <table className="fd-checks">
              <tbody>
                {f.checks.map((c) => (
                  <tr key={c.label}>
                    <td>{c.label}</td>
                    <td className="fd-mark">
                      {CHECK_MARKS[c.mark].emoji} {CHECK_MARKS[c.mark].label}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="fd-maker">만든 이: {data.maker}</div>
        </div>
      </div>
    </Page>
  )
}

export function SheetBack({ data, colorIn = false }: { data: SheetRender; colorIn?: boolean }) {
  if (data.back === 'found' && data.found) return <FoundBack data={data} />
  const src = colorIn && data.lineArtUrl ? data.lineArtUrl : data.artworkUrl
  return (
    <Page data={data} className="sp-back" side="back">
      <div className="bk-art">
        {src ? (
          <img src={src} alt={data.caption ?? `${data.name} 대표 그림`} />
        ) : (
          <span className="sp-photo-emoji" aria-hidden>
            <Pic e={data.emoji} />
          </span>
        )}
      </div>
      <div className="bk-name">{data.name}</div>
      {data.caption && <div className="bk-caption">{data.caption}</div>}
    </Page>
  )
}

/** 정해진 크기(A4)의 소개서를 주어진 너비에 맞게 줄여 보여 줌 */
export function Scaled({ width, children }: { width: number; children: ReactNode }) {
  const s = width / PAGE_W
  return (
    <div className="sp-scaled" style={{ width, height: PAGE_H * s }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: 'top left', width: PAGE_W, height: PAGE_H }}>{children}</div>
    </div>
  )
}

/** 프린터 시험 쪽: 양면 인쇄 뒷면 방향과 여백 확인용 */
export function TestPage({ side }: { side: 'front' | 'back' }) {
  return (
    <div className="sp-page sp-test" style={{ width: 1122, height: 793 }}>
      <div className="tp-corner tl">◤</div>
      <div className="tp-corner tr">◥</div>
      <div className="tp-corner bl">◣</div>
      <div className="tp-corner br">◢</div>
      <div className="tp-up">⬆ 위쪽</div>
      <div className="tp-big">{side === 'front' ? '앞면 1' : '뒷면 2'}</div>
      <p className="tp-note">
        {side === 'front'
          ? '종이를 뒤집어 뒷면을 봐요. 뒷면 "⬆ 위쪽"이 앞면과 같은 쪽이면 그대로, 거꾸로면 [뒷장 방향 뒤집기]를 켜요.'
          : '이 글자가 바로 보이면 성공이에요. 네 귀퉁이 세모가 다 보이면 여백도 괜찮아요.'}
      </p>
      <div className="sp-copy">{COPYRIGHT}</div>
    </div>
  )
}
