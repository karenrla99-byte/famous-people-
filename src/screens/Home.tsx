import { Art, ArtTile } from '../components/Art'
import { BigButton, ScreenTitle } from '../components/common'

export type Mode = 'follow' | 'search'

interface Props {
  onPick: (mode: Mode) => void
  onCopyright: () => void
}

export function Home({ onPick, onCopyright }: Props) {
  return (
    <div className="screen home">
      <div className="home-hero">
        <div className="home-hero-text">
          <ScreenTitle speech="빛나는 사람들. 우리나라를 빛낸 인물을 알아봐요. 따라가요는 이야기 듣고 소개서 만들기. 찾아봐요는 직접 찾아서 소개서 만들기. 출처와 저작권도 배울 수 있어요.">빛나는 사람들</ScreenTitle>
          <p className="home-sub">우리나라를 빛낸 인물을 알아봐요</p>
        </div>
        <div className="home-hero-art" aria-hidden>
          <Art name="shine" size={150} />
          <Art name="hangul" size={96} className="hero-a" />
          <Art name="ball" size={84} className="hero-b" />
        </div>
      </div>
      <div className="btn-row">
        <BigButton icon={<ArtTile name="follow" tint="sun" size={150} />} label="따라가요" sub="이야기 듣고 소개서 만들기" noSpeak onClick={() => onPick('follow')} />
        <BigButton icon={<ArtTile name="search" tint="sky" size={150} />} label="찾아봐요" sub="직접 찾아서 소개서 만들기" noSpeak onClick={() => onPick('search')} />
      </div>
      <div className="btn-row">
        <BigButton wide icon={<ArtTile name="copyright" tint="coral" size={96} />} label="출처·저작권 배우기" sub="사진을 바르게 쓰는 법" noSpeak onClick={onCopyright} />
      </div>
    </div>
  )
}
