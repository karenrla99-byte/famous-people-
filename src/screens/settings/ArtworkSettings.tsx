import { Pic } from '../../components/Pic'
import { useEffect, useRef, useState } from 'react'
import type { Person } from '../../data/types'
import { usePeople } from '../../lib/people'
import { deleteArtwork, getArtwork, readImageSize, saveArtwork, useArtwork, type ArtworkRecord } from '../../lib/artwork'

const MIN_W = 1600
const MIN_H = 1200

function sizeWarning(w: number, h: number): string {
  const notes: string[] = []
  if (w < MIN_W || h < MIN_H) notes.push(`크기가 ${w}×${h}px 예요 (권장 ${MIN_W}×${MIN_H}px 이상, 인쇄하면 흐릴 수 있어요)`)
  if (Math.abs(w / h - 4 / 3) > 0.02) notes.push('4:3 비율이 아니라서 가운데를 잘라 써요')
  return notes.join(' · ')
}

function ArtworkRow({ person }: { person: Person }) {
  const art = useArtwork(person)
  const [rec, setRec] = useState<ArtworkRecord | undefined>()
  const [caption, setCaption] = useState('')
  const [msg, setMsg] = useState('')
  const imgInput = useRef<HTMLInputElement>(null)
  const lineInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getArtwork(person.id).then((r) => {
      setRec(r)
      setCaption(r?.caption ?? person.artwork?.caption ?? '')
    })
  }, [person, art])

  const onImage = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setMsg('그림 파일(PNG)을 골라 주세요.')
      return
    }
    try {
      const { width, height } = await readImageSize(file)
      await saveArtwork(person.id, {
        image: file,
        lineArt: rec?.lineArt,
        caption: caption.trim(),
        width,
        height,
        updatedAt: Date.now(),
      })
      setMsg(sizeWarning(width, height) || '올렸어요.')
    } catch {
      setMsg('그림을 저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.')
    }
  }

  const onLineArt = async (file: File | undefined) => {
    if (!file || !rec) return
    await saveArtwork(person.id, { ...rec, lineArt: file, updatedAt: Date.now() })
    setMsg('선그림을 올렸어요. (색칠용 인쇄에 써요)')
  }

  const saveCaption = async () => {
    if (!rec || rec.caption === caption.trim()) return
    await saveArtwork(person.id, { ...rec, caption: caption.trim(), updatedAt: Date.now() })
    setMsg('설명을 저장했어요.')
  }

  const remove = async () => {
    if (!window.confirm(`${person.name} 대표 그림을 지울까요?`)) return
    await deleteArtwork(person.id)
    setMsg('지웠어요.')
  }

  return (
    <div className="art-row">
      <div className="art-thumb">
        {art ? <img src={art.url} alt={`${person.name} 대표 그림`} /> : <span aria-hidden><Pic e={person.emoji} /></span>}
      </div>
      <div className="art-body">
        <div className="art-name">
          {person.name} {art ? <span className="ok-badge">그림 있음 · 퍼즐 나옴</span> : <span className="muted-badge">그림 없음 · 퍼즐 건너뜀</span>}
        </div>
        <input
          type="text"
          className="text-input"
          placeholder="한 줄 설명 (예: 거북선 — 이순신 장군이 만든 배예요)"
          value={caption}
          maxLength={60}
          onChange={(e) => setCaption(e.target.value)}
          onBlur={saveCaption}
          disabled={!rec}
          aria-label={`${person.name} 대표 그림 한 줄 설명`}
        />
        <div className="art-actions">
          <button type="button" className="small-btn" onClick={() => imgInput.current?.click()}>
            {rec ? '그림 바꾸기' : '그림 올리기'}
          </button>
          <button type="button" className="small-btn" onClick={() => lineInput.current?.click()} disabled={!rec}>
            {rec?.lineArt ? '선그림 바꾸기' : '선그림 올리기'}
          </button>
          {rec && (
            <button type="button" className="small-btn danger" onClick={remove}>
              지우기
            </button>
          )}
        </div>
        {msg && <p className="set-note">{msg}</p>}
        <input
          ref={imgInput}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          data-testid={`art-upload-${person.id}`}
          onChange={(e) => {
            void onImage(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <input
          ref={lineInput}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          hidden
          onChange={(e) => {
            void onLineArt(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>
    </div>
  )
}

/** 대표 그림 올리기 (정은 선생님이 직접 그린 4:3 PNG, 1600×1200px 이상) */
export function ArtworkSettings() {
  const { people } = usePeople()
  return (
    <section>
      <h2>대표 그림 (퍼즐·뒷장)</h2>
      <p className="set-note">
        처음 6명은 그림이 들어 있어요. 바꾸려면 직접 그린 4:3 PNG (1600×1200px 이상)를 올려요. 그림이 있으면 퍼즐 단계가 나오고, 없으면 건너뛰어요.
        올린 그림은 이 브라우저에만 저장돼요. 지우면 처음 그림으로 돌아가요.
      </p>
      {people.map((p) => (
        <ArtworkRow key={p.id} person={p} />
      ))}
    </section>
  )
}
