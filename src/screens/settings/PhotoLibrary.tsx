import { useEffect, useMemo, useRef, useState } from 'react'
import type { Person } from '../../data/types'
import {
  deletePhoto,
  LICENSES,
  MAX_CANDIDATES,
  missingCredit,
  newPhotoId,
  savePhoto,
  shrinkImage,
  type PhotoRecord,
} from '../../lib/photos'

function Thumb({ rec, onDelete }: { rec: PhotoRecord; onDelete: () => void }) {
  const url = useMemo(() => URL.createObjectURL(rec.blob), [rec.blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])
  return (
    <div className="plib-card">
      <img src={url} alt="보관한 사진" />
      <div className="plib-credit">
        출처: {rec.source} · {rec.author} · {rec.license}
        {rec.url && <span className="plib-url"> · {rec.url}</span>}
      </div>
      <button type="button" className="small-btn danger" onClick={onDelete}>
        빼기
      </button>
    </div>
  )
}

interface Props {
  people: Person[]
  records: PhotoRecord[]
  personId: string
  onPersonChange: (id: string) => void
}

/** 사진 보관함: 출처(사이트 이름·만든 사람·이용 조건)를 채워야 넣을 수 있다 */
export function PhotoLibrary({ people, records, personId, onPersonChange }: Props) {
  const person = people.find((p) => p.id === personId) ?? people[0]
  const mine = records.filter((r) => r.personId === person?.id)
  const [pending, setPending] = useState<Blob | null>(null)
  const [source, setSource] = useState('')
  const [author, setAuthor] = useState('')
  const [license, setLicense] = useState('')
  const [url, setUrl] = useState('')
  const [msg, setMsg] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const pendingUrl = useMemo(() => (pending ? URL.createObjectURL(pending) : ''), [pending])
  useEffect(() => () => {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl)
  }, [pendingUrl])

  const take = async (blob: Blob | null | undefined) => {
    if (!blob) return
    if (!blob.type.startsWith('image/')) {
      setMsg('사진 파일(그림 파일)을 골라 주세요.')
      return
    }
    try {
      setPending(await shrinkImage(blob))
      setMsg('')
    } catch {
      setMsg('사진을 열 수 없어요. 다른 파일을 골라 주세요.')
    }
  }

  const credit = { source, author, license }
  const missing = missingCredit(credit)

  const add = async () => {
    if (!person || !pending) return
    if (missing.length) {
      setMsg(`출처를 채워 주세요: ${missing.join(', ')}`)
      return
    }
    try {
      await savePhoto({
        id: newPhotoId(),
        personId: person.id,
        blob: pending,
        source: source.trim(),
        author: author.trim(),
        license: license.trim(),
        url: url.trim() || undefined,
        addedAt: Date.now(),
      })
      setPending(null)
      setAuthor('')
      setUrl('')
      setMsg(`${person.name} 사진을 넣었어요.`)
    } catch {
      setMsg('저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
    }
  }

  const remove = async (rec: PhotoRecord) => {
    if (!window.confirm('이 사진을 보관함에서 뺄까요? (이미 만든 소개서에는 남아 있어요)')) return
    await deletePhoto(rec.id)
  }

  if (!person) return null

  return (
    <section id="photos">
      <h2>사진 보관함</h2>
      <p className="set-note">
        출처를 적은 사진을 인물별로 넣어 두면 학생이 '사진 고르기'에서 골라요 (한 사람 {MAX_CANDIDATES}장까지). 자유 이용 사진(위키미디어
        공용 등)이나 직접 찍은 사진을 써요. 인터넷에서 찾은 사진은 수업(인쇄·전자칠판) 안에서만 쓰고 공개하지 않아요.
      </p>

      <div className="chip-row pe-left" role="tablist" aria-label="사진을 넣을 인물">
        {people.map((p) => {
          const n = records.filter((r) => r.personId === p.id).length
          return (
            <button key={p.id} type="button" className={p.id === person.id ? 'chip on' : 'chip'} onClick={() => onPersonChange(p.id)} aria-pressed={p.id === person.id}>
              {p.emoji} {p.name} {n > 0 && <span className="count-badge">{n}</span>}
            </button>
          )
        })}
      </div>

      {mine.length > 0 ? (
        <div className="plib-grid">
          {mine.map((r) => (
            <Thumb key={r.id} rec={r} onDelete={() => void remove(r)} />
          ))}
        </div>
      ) : (
        <p className="set-note">{person.name} 사진이 아직 없어요.</p>
      )}
      {mine.length > MAX_CANDIDATES && <p className="warn">{MAX_CANDIDATES}장이 넘어서 앞의 {MAX_CANDIDATES}장만 학생에게 보여요.</p>}

      <div className="plib-add">
        <h3>＋ {person.name} 사진 넣기</h3>
        <div className="plib-pick">
          <button type="button" className="small-btn" onClick={() => fileRef.current?.click()}>
            사진 파일 고르기
          </button>
          <div
            className="paste-zone"
            tabIndex={0}
            role="button"
            aria-label="여기를 누르고 붙여 넣기"
            onPaste={(e) => {
              const item = [...e.clipboardData.items].find((i) => i.type.startsWith('image/'))
              if (item) {
                e.preventDefault()
                void take(item.getAsFile())
              } else setMsg('붙여 넣은 것에 사진이 없어요.')
            }}
          >
            여기를 누르고 Ctrl+V 로 붙여 넣어도 돼요
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            data-testid="photo-upload"
            onChange={(e) => {
              void take(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </div>
        {pending && (
          <div className="plib-pending">
            <img src={pendingUrl} alt="넣을 사진 미리 보기" />
            <div className="plib-form">
              <b>출처를 꼭 적어요</b>
              <label className="pe-field">
                <span className="pe-label">
                  사이트 이름<span className="pe-need"> *</span>
                </span>
                <input className="text-input" value={source} onChange={(e) => setSource(e.target.value)} placeholder="예: 위키미디어 공용" />
              </label>
              <label className="pe-field">
                <span className="pe-label">
                  만든 사람 (찍은 사람)<span className="pe-need"> *</span>
                </span>
                <input className="text-input" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="예: 홍길동 / 모르면 '알 수 없음'" />
              </label>
              <label className="pe-field">
                <span className="pe-label">
                  이용 조건<span className="pe-need"> *</span>
                </span>
                <input className="text-input" list="license-list" value={license} onChange={(e) => setLicense(e.target.value)} placeholder="골라도 되고 직접 적어도 돼요" />
                <datalist id="license-list">
                  {LICENSES.map((l) => (
                    <option key={l} value={l} />
                  ))}
                </datalist>
              </label>
              <div className="chip-row pe-left">
                {LICENSES.map((l) => (
                  <button key={l} type="button" className={license === l ? 'chip small on' : 'chip small'} onClick={() => setLicense(l)}>
                    {l}
                  </button>
                ))}
              </div>
              <label className="pe-field">
                <span className="pe-label">사진 주소 (있으면)</span>
                <input className="text-input" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." />
              </label>
              {missing.length > 0 && <p className="set-note">아직 비어 있는 칸: {missing.join(', ')}</p>}
              <div className="art-actions">
                <button type="button" className="small-btn on" onClick={() => void add()} disabled={missing.length > 0}>
                  보관함에 넣기
                </button>
                <button type="button" className="small-btn" onClick={() => setPending(null)}>
                  그만두기
                </button>
              </div>
            </div>
          </div>
        )}
        {msg && <p className="set-note" role="status">{msg}</p>}
      </div>
    </section>
  )
}
