import { useEffect, useRef, useState } from 'react'
import { exportBackup, importBackup, lastBackupAt } from '../../lib/backup'
import { downloadBlob, today } from '../../lib/exporter'
import { listSheets } from '../../lib/sheets'

function fmt(ts: number) {
  const d = new Date(ts)
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** 수업 끝 "백업할까요?" 안내: 마지막 백업 뒤에 만든 소개서 수 */
export function useUnbackedCount(version = 0): number {
  const [n, setN] = useState(0)
  useEffect(() => {
    const last = lastBackupAt() ?? 0
    listSheets().then((all) => setN(all.filter((s) => s.createdAt > last).length))
  }, [version])
  return n
}

export function BackupReminder({ count, onBackup }: { count: number; onBackup: () => void }) {
  if (count === 0) return null
  return (
    <div className="backup-banner" role="status">
      <span>
        백업하지 않은 소개서가 <b>{count}장</b> 있어요. 수업이 끝났으면 백업할까요?
      </span>
      <button type="button" className="small-btn" onClick={onBackup}>
        지금 백업하기
      </button>
    </div>
  )
}

export function BackupSettings({ onDone }: { onDone: () => void }) {
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState('')
  const [withSettings, setWithSettings] = useState(true)
  const input = useRef<HTMLInputElement>(null)
  const last = lastBackupAt()

  const doExport = async () => {
    setBusy('백업 파일을 만드는 중…')
    setMsg('')
    try {
      downloadBlob(await exportBackup(), `빛나는사람들-백업-${today()}.zip`)
      setMsg('백업 파일을 저장했어요. USB나 드라이브에 옮겨 두면 안전해요.')
      onDone()
    } catch {
      setMsg('백업 파일을 만들지 못했어요.')
    } finally {
      setBusy('')
    }
  }

  const doImport = async (file: File | undefined) => {
    if (!file) return
    if (!window.confirm('백업 파일을 불러와 지금 데이터에 합칠까요? 같은 소개서·그림은 백업 것으로 바뀌어요.')) return
    setBusy('불러오는 중…')
    setMsg('')
    try {
      const r = await importBackup(file, { settings: withSettings })
      setMsg(`불러왔어요. 소개서 ${r.sheets}장, 대표 그림 ${r.artworks}개, 사진 ${r.photos}장, 인물 ${r.people}명${r.settings ? ', 설정' : ''}.`)
      onDone()
      // 설정을 바꿨으면 새로 읽기
      if (r.settings) setTimeout(() => window.location.reload(), 1200)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '불러오지 못했어요.')
    } finally {
      setBusy('')
    }
  }

  return (
    <section id="backup">
      <h2>백업</h2>
      <p className="set-note">
        브라우저 저장은 임시예요. 컴퓨터를 정리하거나 브라우저 기록을 지우면 사라질 수 있어요. 진짜 보관은 백업 파일로 해요. (설정, 대표 그림,
        사진 보관함, 완성 소개서가 들어가요)
      </p>
      <p className="set-note">마지막 백업: {last ? fmt(last) : '아직 없어요'}</p>
      <div className="deco-row">
        <button type="button" className="small-btn" onClick={doExport} disabled={!!busy}>
          백업 파일 내보내기
        </button>
        <button type="button" className="small-btn" onClick={() => input.current?.click()} disabled={!!busy}>
          백업 불러오기
        </button>
        <button type="button" className={withSettings ? 'small-btn on' : 'small-btn'} aria-pressed={withSettings} onClick={() => setWithSettings(!withSettings)}>
          {withSettings ? '' : ''} 설정도 불러오기
        </button>
      </div>
      {(busy || msg) && <p className="set-note">{busy || msg}</p>}
      <input
        ref={input}
        type="file"
        accept=".zip,application/zip"
        hidden
        data-testid="backup-import"
        onChange={(e) => {
          void doImport(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </section>
  )
}
