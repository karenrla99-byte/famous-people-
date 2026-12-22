import { BackButton, ScreenTitle } from '../components/common'

/** 아직 만들지 않은 단계 자리 표시 */
export function ComingSoon({ title, detail, onBack }: { title: string; detail?: string; onBack: () => void }) {
  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech={`${title}. 곧 만들어요.`}>{title}</ScreenTitle>
      <div className="coming-soon">
        <span aria-hidden></span>
        <p>곧 만들어요!</p>
        {detail && <p className="coming-detail">{detail}</p>}
      </div>
    </div>
  )
}
