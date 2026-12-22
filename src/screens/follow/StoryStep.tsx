import { ArtTile, personArt, personTint, type ArtName, type Tint } from '../../components/Art'
import { ScreenTitle, SpeakButton } from '../../components/common'
import type { Person } from '../../data/types'

/** 이야기 한 줄마다 어울리는 그림 (낱말로 고른다) */
const LINE_ART: [RegExp, ArtName, Tint][] = [
  [/\d+년|태어|그때|어릴/, 'whenWhere', 'sky'],
  [/기억|존경|사랑|멋|자랑/, 'great', 'coral'],
  [/만들|발명|새로운/, 'invent', 'sun'],
  [/지키|싸우|전쟁|장군|물리/, 'defend', 'sky'],
  [/선수|경기|대회|메달|골|운동/, 'sport', 'coral'],
  [/글|책|공부|학생|배우/, 'writing', 'lime'],
]
const lineArt = (line: string, i: number): [ArtName, Tint] => {
  if (i === 0) return ['who', 'sun']
  const hit = LINE_ART.find(([re]) => re.test(line))
  return hit ? [hit[1], hit[2]] : ['deed', 'sun']
}

export function StoryStep({ person, onNext }: { person: Person; onNext: () => void }) {
  const all = person.story.join(' ')
  return (
    <>
      <div className="story-head">
        <ArtTile name={personArt(person)} tint={personTint(person)} size={110} />
        <ScreenTitle speech={`${person.name} 이야기. ${all}`}>{person.name} 이야기</ScreenTitle>
      </div>
      <ol className="story">
        {person.story.map((line, i) => (
          <li key={i}>
            <ArtTile name={lineArt(line, i)[0]} tint={lineArt(line, i)[1]} size={56} className="story-art" />
            <span className="story-text">{line}</span>
            <SpeakButton text={line} />
          </li>
        ))}
      </ol>
      <button type="button" className="next-btn" onClick={onNext}>
        다 읽었어요
      </button>
    </>
  )
}
