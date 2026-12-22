import { useState, type ReactNode } from 'react'
import { BackButton } from '../components/common'
import { PinPad } from '../components/PinPad'
import { useSettings, type ControlPosition, type FontScale, type SpeechMode } from '../lib/settings'
import { canSpeak, speak } from '../lib/speech'
import { HELP_LEVELS } from '../data/levels'
import { ArtworkSettings } from './settings/ArtworkSettings'
import { DeviceCheck } from './settings/DeviceCheck'
import { BackupReminder, BackupSettings, useUnbackedCount } from './settings/BackupSettings'
import { SheetsGallery } from './settings/SheetsGallery'
import { PeopleSettings } from './settings/PeopleSettings'
import { PersonEditor } from './settings/PersonEditor'
import { PhotoLibrary } from './settings/PhotoLibrary'
import type { Person } from '../data/types'
import { newPersonId, usePeople } from '../lib/people'
import { usePhotoRecords } from '../lib/photos'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="set-row">
      <div className="set-label">{label}</div>
      <div className="set-control">{children}</div>
    </div>
  )
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map(([v, label]) => (
        <button key={v} type="button" className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function SettingsScreen({ onBack }: { onBack: () => void }) {
  const { settings, update } = useSettings()
  const [changingPin, setChangingPin] = useState<'off' | 'new' | 'confirm'>('off')
  const [dataVersion, setDataVersion] = useState(0)
  const unbacked = useUnbackedCount(dataVersion)
  const bump = () => setDataVersion((v) => v + 1)
  const [draftPin, setDraftPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')

  const { people } = usePeople()
  const photos = usePhotoRecords()
  /** undefined = 편집 안 함, null = 새 인물 */
  const [editing, setEditing] = useState<Person | null | undefined>(undefined)
  const [newId, setNewId] = useState(newPersonId)
  const [photoPerson, setPhotoPerson] = useState('')
  const [savedMsg, setSavedMsg] = useState('')

  const jump = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))

  if (editing !== undefined) {
    return (
      <PersonEditor
        person={editing ?? undefined}
        newId={newId}
        onCancel={() => {
          setEditing(undefined)
          jump('people')
        }}
        onSaved={(p) => {
          setEditing(undefined)
          setNewId(newPersonId())
          setPhotoPerson(p.id)
          setSavedMsg(`${p.name} 저장했어요. 사진은 아래 사진 보관함에서, 대표 그림은 대표 그림 칸에서 넣어요.`)
          jump('people')
        }}
      />
    )
  }

  return (
    <div className="screen settings">
      <BackButton onClick={onBack} label="나가기" />
      <h1>선생님 설정</h1>
      <BackupReminder count={unbacked} onBackup={() => document.getElementById('backup')?.scrollIntoView({ behavior: 'smooth' })} />

      <section>
        <h2>수업</h2>
        <Row label="기본 도움 단계">
          <Seg
            value={settings.defaultHelpLevel}
            options={HELP_LEVELS.map((h) => [h.id, `${h.emoji} ${h.label}`])}
            onChange={(v) => update({ defaultHelpLevel: v })}
          />
        </Row>
        <Row label="진짜 검색 (구글·네이버 링크)">
          <Seg
            value={settings.realSearch ? 'on' : 'off'}
            options={[
              ['off', '끄기'],
              ['on', '켜기'],
            ]}
            onChange={(v) => update({ realSearch: v === 'on' })}
          />
        </Row>
        <Row label="구글 세이프서치">
          <Seg
            value={settings.safeSearch ? 'on' : 'off'}
            options={[
              ['on', '켜기'],
              ['off', '끄기'],
            ]}
            onChange={(v) => update({ safeSearch: v === 'on' })}
          />
          <span className="set-note">학교·기기의 유해 사이트 차단도 함께 확인해 주세요. 네이버는 주소로 켤 수 없어요.</span>
        </Row>
        <Row label="연습 검색 사진 (위키미디어 공용)">
          <Seg
            value={settings.practicePhotos ? 'on' : 'off'}
            options={[
              ['on', '보이기'],
              ['off', '숨기기'],
            ]}
            onChange={(v) => update({ practicePhotos: v === 'on' })}
          />
          <span className="set-note">공용 사진은 걸러지지 않은 검색이에요. 수업 전에 한번 찾아봐 주세요.</span>
        </Row>
        <Row label="패들릿 주소">
          <input
            type="url"
            className="text-input"
            placeholder="https://padlet.com/..."
            value={settings.padletUrl}
            onChange={(e) => update({ padletUrl: e.target.value.trim() })}
          />
        </Row>
      </section>

      <section>
        <h2>보기·듣기</h2>
        <Row label="읽어 주기">
          <Seg<SpeechMode>
            value={settings.speechMode}
            options={[
              ['auto', '자동'],
              ['button', '버튼'],
              ['off', '끄기'],
            ]}
            onChange={(v) => update({ speechMode: v })}
          />
          {canSpeak() ? (
            <button type="button" className="small-btn" onClick={() => speak('안녕하세요. 빛나는 사람들입니다.')}>
              소리 시험
            </button>
          ) : (
            <span className="warn">이 브라우저는 읽어 주기를 지원하지 않아요.</span>
          )}
        </Row>
        <Row label="글자 크기">
          <Seg<FontScale>
            value={settings.fontScale}
            options={[
              ['normal', '보통'],
              ['large', '크게'],
              ['xlarge', '아주 크게'],
            ]}
            onChange={(v) => update({ fontScale: v })}
          />
        </Row>
        <Row label="고대비">
          <Seg
            value={settings.highContrast ? 'on' : 'off'}
            options={[
              ['off', '끄기'],
              ['on', '켜기'],
            ]}
            onChange={(v) => update({ highContrast: v === 'on' })}
          />
        </Row>
        <Row label="움직임 줄이기">
          <Seg
            value={settings.reduceMotion ? 'on' : 'off'}
            options={[
              ['off', '끄기'],
              ['on', '켜기'],
            ]}
            onChange={(v) => update({ reduceMotion: v === 'on' })}
          />
          <span className="set-note">기기에서 움직임 줄이기를 켜 두었으면 여기가 '끄기'여도 자동으로 줄여요.</span>
        </Row>
        <Row label="조작 위치">
          <Seg<ControlPosition>
            value={settings.controlPosition}
            options={[
              ['default', '기본'],
              ['bottom', '아래쪽 모음'],
            ]}
            onChange={(v) => update({ controlPosition: v })}
          />
        </Row>
      </section>

      <DeviceCheck />

      <PeopleSettings
        photos={photos}
        onEdit={(p) => {
          setSavedMsg('')
          setEditing(p)
        }}
        onPhotos={(id) => {
          setPhotoPerson(id)
          jump('photos')
        }}
      />
      {savedMsg && (
        <p className="saved-msg" role="status">
          {savedMsg}
        </p>
      )}

      <PhotoLibrary people={people} records={photos} personId={photoPerson} onPersonChange={setPhotoPerson} />

      <ArtworkSettings />

      <SheetsGallery key={dataVersion} onChanged={bump} />

      <BackupSettings onDone={bump} />

      <section>
        <h2>비밀번호</h2>
        <button type="button" className="small-btn" onClick={() => setChangingPin('new')}>
          비밀번호 바꾸기
        </button>
        {pinMsg && <span className="set-note"> {pinMsg}</span>}
      </section>

      {changingPin === 'new' && (
        <PinPad
          title="새 비밀번호"
          onCancel={() => setChangingPin('off')}
          onSubmit={(p) => {
            setDraftPin(p)
            setChangingPin('confirm')
          }}
        />
      )}
      {changingPin === 'confirm' && (
        <PinPad
          title="한 번 더 눌러 주세요"
          onCancel={() => setChangingPin('off')}
          onSubmit={(p) => {
            if (p === draftPin) {
              update({ pin: p })
              setPinMsg('비밀번호를 바꿨어요.')
            } else {
              setPinMsg('두 번 누른 숫자가 달라서 바꾸지 않았어요.')
            }
            setChangingPin('off')
          }}
        />
      )}
    </div>
  )
}
