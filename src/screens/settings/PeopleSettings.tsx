import { Pic } from '../../components/Pic'
import { GROUPS } from '../../data/people'
import type { GroupId, Person } from '../../data/types'
import { josa } from '../../lib/josa'
import { isBuiltin, removePerson, usePeople } from '../../lib/people'
import type { PhotoRecord } from '../../lib/photos'
import { useSettings } from '../../lib/settings'

interface Props {
  photos: PhotoRecord[]
  onEdit: (p: Person | null) => void
  onPhotos: (id: string) => void
}

/** 보이는 인물·묶음 + 인물 추가·수정 */
export function PeopleSettings({ photos, onEdit, onPhotos }: Props) {
  const { people, editedIds } = usePeople()
  const { settings, update } = useSettings()
  const hidden = new Set(settings.hiddenPeople)

  const setVisible = (ids: string[], on: boolean) => {
    const next = new Set(hidden)
    ids.forEach((id) => (on ? next.delete(id) : next.add(id)))
    update({ hiddenPeople: [...next] })
  }

  const usedGroups = GROUPS.filter((g) => people.some((p) => p.groups.includes(g.id)))
  const groupState = (g: GroupId) => {
    const ids = people.filter((p) => p.groups.includes(g)).map((p) => p.id)
    const shown = ids.filter((id) => !hidden.has(id)).length
    return { ids, all: shown === ids.length, none: shown === 0 }
  }

  const reset = async (p: Person) => {
    if (!window.confirm(`${p.name}${josa(p.name, '을', '를')} 처음 들어 있던 내용으로 되돌릴까요? 고친 내용과 이야기 장면 그림은 지워져요.`)) return
    await removePerson(p.id)
  }
  const remove = async (p: Person) => {
    if (!window.confirm(`${p.name}${josa(p.name, '을', '를')} 지울까요? 이 인물의 대표 그림, 이야기 장면 그림, 사진 보관함 사진도 함께 지워져요. (이미 만든 소개서는 남아요)`)) return
    await removePerson(p.id)
    setVisible([p.id], true)
  }

  return (
    <section id="people">
      <h2>인물</h2>
      <p className="set-note">
        표시한 인물만 학생 화면에 보여요. 인물을 고치거나 새로 넣을 수 있어요. 고친 내용은 이 브라우저에 저장되고 백업 파일에 함께
        들어가요.
      </p>

      {usedGroups.length > 0 && (
        <div className="pe-field">
          <span className="pe-label">묶음으로 한꺼번에</span>
          <div className="chip-row pe-left">
            {usedGroups.map((g) => {
              const st = groupState(g.id)
              return (
                <button
                  key={g.id}
                  type="button"
                  className={st.all ? 'chip on' : 'chip'}
                  onClick={() => setVisible(st.ids, !st.all)}
                  aria-pressed={st.all}
                  title={st.all ? '누르면 이 묶음을 모두 숨겨요' : '누르면 이 묶음을 모두 보여요'}
                >
                  {st.all ? '' : st.none ? '' : ''} {g.emoji} {g.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <ul className="people-list">
        {people.map((p) => {
          const on = !hidden.has(p.id)
          const builtin = isBuiltin(p.id)
          const edited = editedIds.has(p.id)
          const nPhotos = photos.filter((r) => r.personId === p.id).length + p.photos.length
          return (
            <li key={p.id} className={on ? 'people-row' : 'people-row off'}>
              <button type="button" className="people-toggle" onClick={() => setVisible([p.id], !on)} aria-pressed={on} aria-label={`${p.name} 보이기`}>
                {on ? '' : ''}
              </button>
              <span className="people-emoji" aria-hidden>
                <Pic e={p.emoji} />
              </span>
              <span className="people-main">
                <span className="people-name">
                  {p.name}
                  {p.needsCheck && <span className="todo-badge">확인 필요</span>}
                  {!builtin && <span className="tag-badge new">새 인물</span>}
                  {builtin && edited && <span className="tag-badge">고침</span>}
                </span>
                <span className="people-sub">
                  {p.groups.map((g) => GROUPS.find((x) => x.id === g)?.name).filter(Boolean).join(' · ') || '묶음 없음'} · {nPhotos}장
                </span>
              </span>
              <span className="people-actions">
                <button type="button" className="small-btn" onClick={() => onEdit(p)}>
                  고치기
                </button>
                <button type="button" className="small-btn" onClick={() => onPhotos(p.id)}>
                  사진
                </button>
                {builtin && edited && (
                  <button type="button" className="small-btn" onClick={() => void reset(p)}>
                    ↩ 원래대로
                  </button>
                )}
                {!builtin && (
                  <button type="button" className="small-btn danger" onClick={() => void remove(p)}>
                    지우기
                  </button>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <button type="button" className="small-btn on pe-add" onClick={() => onEdit(null)}>
        ＋ 새 인물 넣기
      </button>
    </section>
  )
}
