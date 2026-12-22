import { ArtTile, type Tint } from '../components/Art'
import { BackButton, BigButton, ScreenTitle } from '../components/common'
import { HELP_LEVELS } from '../data/levels'
import type { HelpLevel } from '../data/types'
import { useSettings } from '../lib/settings'

const TINT: Record<HelpLevel, Tint> = { low: 'sun', mid: 'lime', high: 'sky' }

interface Props {
  onPick: (level: HelpLevel) => void
  onBack: () => void
}

export function HelpLevelSelect({ onPick, onBack }: Props) {
  const { settings } = useSettings()
  return (
    <div className="screen">
      <BackButton onClick={onBack} />
      <ScreenTitle speech="얼마나 도와줄까요? 많이 도와줘요는 그림 조각을 끌어 넣어요. 조금 도와줘요는 글자 조각을 끌어 넣어요. 혼자 해요는 직접 써요.">얼마나 도와줄까요?</ScreenTitle>
      <div className="btn-row">
        {HELP_LEVELS.map((h) => (
          <BigButton
            key={h.id}
            icon={<ArtTile name={`help-${h.id}`} tint={TINT[h.id]} size={140} />}
            label={h.label}
            sub={h.sub}
            color={h.color}
            noSpeak
            selected={settings.defaultHelpLevel === h.id}
            onClick={() => onPick(h.id)}
          />
        ))}
      </div>
    </div>
  )
}
