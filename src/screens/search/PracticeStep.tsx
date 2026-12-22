import { useEffect, useState } from 'react'
import { ScreenTitle, SpeakButton } from '../../components/common'
import { getArticle, searchCommons, searchWiki, type CommonsPhoto, type WikiArticle, type WikiHit } from '../../lib/wiki'

type Tab = 'text' | 'photo'
type Load<T> = { state: 'loading' } | { state: 'error'; msg: string } | { state: 'done'; items: T[] }

/** 좋은 결과 vs 조심할 결과 (늘 같은 예시로 비교) */
function CompareCard() {
  return (
    <div className="lx-compare result-compare">
      <div className="lx-box ok">
        <div className="lx-box-title">좋은 결과</div>
        <div>제목에 찾는 사람 이름이 있어요</div>
        <div>누가 만든 곳인지 알 수 있어요</div>
        <div>출처가 적혀 있어요</div>
      </div>
      <div className="lx-box no">
        <div className="lx-box-title">조심할 결과</div>
        <div>"깜짝 놀랄 비밀!" 같은 말</div>
        <div>물건을 팔아요 (광고)</div>
        <div>누가 썼는지 몰라요</div>
      </div>
    </div>
  )
}

function useSearch<T>(q: string, run: (q: string) => Promise<T[]>, enabled: boolean): Load<T> {
  const [res, setRes] = useState<{ q: string; load: Load<T> } | null>(null)
  useEffect(() => {
    if (!enabled) return
    let alive = true
    run(q)
      .then((items) => alive && setRes({ q, load: { state: 'done', items } }))
      .catch((e: Error) => alive && setRes({ q, load: { state: 'error', msg: e.message } }))
    return () => {
      alive = false
    }
  }, [q, run, enabled])
  return res && res.q === q ? res.load : { state: 'loading' }
}

function Status<T>({ load, empty }: { load: Load<T>; empty: string }) {
  if (load.state === 'loading') return <p className="search-status">찾는 중이에요…</p>
  if (load.state === 'error')
    return (
      <p className="search-status warn">
        {load.msg}. 인터넷 연결을 확인하거나 선생님께 말해요.
      </p>
    )
  if (load.items.length === 0) return <p className="search-status">{empty}</p>
  return null
}

interface Props {
  queries: string[]
  showPhotos: boolean
  article: WikiArticle | null
  photo: CommonsPhoto | null
  onArticle: (a: WikiArticle | null) => void
  onPhoto: (p: CommonsPhoto | null) => void
  onNext: () => void
}

/** 연습 검색: 한국어 위키백과(글) + 위키미디어 공용(사진) */
export function PracticeStep({ queries, showPhotos, article, photo, onArticle, onPhoto, onNext }: Props) {
  const [qi, setQi] = useState(queries.length - 1)
  const [tab, setTab] = useState<Tab>('text')
  const q = queries[qi]
  const wiki = useSearch<WikiHit>(q, searchWiki, true)
  const commons = useSearch<CommonsPhoto>(q, searchCommons, showPhotos && tab === 'photo')
  const [open, setOpen] = useState<{ hit: WikiHit; load: WikiArticle | 'loading' | 'error' } | null>(null)
  const [openPhoto, setOpenPhoto] = useState<CommonsPhoto | null>(null)

  const openHit = (hit: WikiHit) => {
    setOpen({ hit, load: 'loading' })
    getArticle(hit.title)
      .then((a) => setOpen((o) => (o?.hit === hit ? { hit, load: a } : o)))
      .catch(() => setOpen((o) => (o?.hit === hit ? { hit, load: 'error' } : o)))
  }

  return (
    <>
      <ScreenTitle speech="연습 검색. 위키에서 찾아봐요. 좋은 결과와 조심할 결과를 비교해요.">연습 검색 (위키)</ScreenTitle>

      {queries.length > 1 && (
        <div className="chip-row">
          {queries.map((x, i) => (
            <button key={x} type="button" className={i === qi ? 'chip on' : 'chip'} onClick={() => setQi(i)} aria-pressed={i === qi}>
              검색어 {i + 1}: {x}
            </button>
          ))}
        </div>
      )}
      {queries.length === 1 && <div className="query-show">{q}</div>}

      <CompareCard />

      {showPhotos && (
        <div className="seg search-tabs" role="tablist">
          <button type="button" role="tab" className={tab === 'text' ? 'on' : ''} aria-selected={tab === 'text'} onClick={() => setTab('text')}>
            글 찾기
          </button>
          <button type="button" role="tab" className={tab === 'photo' ? 'on' : ''} aria-selected={tab === 'photo'} onClick={() => setTab('photo')}>
            사진 찾기
          </button>
        </div>
      )}

      {tab === 'text' && (
        <div className="result-list">
          <Status load={wiki} empty="찾은 글이 없어요. 검색어를 바꿔 볼까요?" />
          {wiki.state === 'done' &&
            wiki.items.map((h) => (
              <div key={h.title} className={article?.title === h.title ? 'result-card on' : 'result-card'}>
                <div className="result-title">
                  {article?.title === h.title && ''}
                  {h.title}
                </div>
                <div className="result-snippet">{h.snippet}</div>
                <div className="result-src">한국어 위키백과</div>
                <div className="result-actions">
                  <SpeakButton text={`${h.title}. ${h.snippet}`} />
                  <button type="button" className="small-btn" onClick={() => openHit(h)}>
                    열어 보기
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {tab === 'photo' && (
        <>
          <p className="step-note">사진 밑에 만든 사람과 이용 조건이 있어요. 출처로 꼭 써요.</p>
          <Status load={commons} empty="찾은 사진이 없어요. 이름으로 찾아볼까요?" />
          {commons.state === 'done' && (
            <div className="commons-grid">
              {commons.items.map((p) => (
                <button key={p.page || p.title} type="button" className={photo?.page === p.page ? 'commons-card on' : 'commons-card'} onClick={() => setOpenPhoto(p)}>
                  <img src={p.thumb} alt={p.description || p.title} loading="lazy" />
                  <span className="commons-credit">
                    {p.author} · {p.license}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <button type="button" className="next-btn" onClick={onNext}>
        {article || photo ? '다 찾았어요' : '그만 찾을래요'}
      </button>

      {open && (
        <div className="modal-backdrop" onClick={() => setOpen(null)}>
          <div className="modal article-modal" role="dialog" aria-label={open.hit.title} onClick={(e) => e.stopPropagation()}>
            <h2>{open.hit.title}</h2>
            {open.load === 'loading' && <p className="search-status">여는 중이에요…</p>}
            {open.load === 'error' && <p className="search-status warn">글을 열지 못했어요.</p>}
            {typeof open.load === 'object' && (
              <>
                <div className="article-body">
                  {open.load.thumb && <img src={open.load.thumb} alt="" />}
                  <p>{open.load.extract || open.hit.snippet}</p>
                </div>
                <SpeakButton text={open.load.extract || open.hit.snippet} />
                <div className="credit-line">
                  출처: 한국어 위키백과 · 「{open.load.title}」 · {open.load.url}
                </div>
                <div className="check-list">
                  <b>스스로 확인해요</b>
                  <div>내가 찾는 사람이 맞나요?</div>
                  <div>제목과 내용이 맞나요?</div>
                </div>
              </>
            )}
            <div className="btn-pair">
              {typeof open.load === 'object' && (
                <button
                  type="button"
                  className="next-btn"
                  onClick={() => {
                    onArticle(open.load as WikiArticle)
                    setOpen(null)
                  }}
                >
                  이 글로 할래요
                </button>
              )}
              <button type="button" className="sub-btn" onClick={() => setOpen(null)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {openPhoto && (
        <div className="modal-backdrop" onClick={() => setOpenPhoto(null)}>
          <div className="modal article-modal" role="dialog" aria-label="사진 보기" onClick={(e) => e.stopPropagation()}>
            <img className="photo-big" src={openPhoto.thumb} alt={openPhoto.description || openPhoto.title} />
            {openPhoto.description && <p>{openPhoto.description}</p>}
            <div className="credit-line">
              출처: 위키미디어 공용 · 만든 사람: {openPhoto.author} · 이용 조건: {openPhoto.license}
            </div>
            <div className="btn-pair">
              <button
                type="button"
                className="next-btn"
                onClick={() => {
                  onPhoto(openPhoto)
                  setOpenPhoto(null)
                }}
              >
                이 사진 고를래요
              </button>
              <button type="button" className="sub-btn" onClick={() => setOpenPhoto(null)}>
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
