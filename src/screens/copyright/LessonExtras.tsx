import type { CardExtra } from '../../data/copyright'

/** 카드마다 아래에 붙는 그림·예시 (글자는 짧게) */
export function LessonExtra({ kind }: { kind: CardExtra }) {
  switch (kind) {
    case 'maker':
      return (
        <div className="lx-row">
          {[
            ['📷', '사진'],
            ['🖼️', '그림'],
            ['📖', '글'],
            ['🎵', '노래'],
          ].map(([e, t]) => (
            <div key={t} className="lx-tile">
              <span className="lx-big" aria-hidden>
                {e}
              </span>
              <b>{t}</b>
              <span className="lx-arrow" aria-hidden>
                ⬇
              </span>
              <span>🧑‍🎨 만든 사람</span>
            </div>
          ))}
        </div>
      )
    case 'tag':
      return (
        <div className="lx-frame">
          <span className="lx-big" aria-hidden>
            🖼️
          </span>
          <div className="lx-tag">
            <span aria-hidden>🏷️</span> 출처: 어디에서 가져왔나요?
          </div>
        </div>
      )
    case 'howto':
      return (
        <div className="lx-howto">
          <div className="lx-credit">
            출처: <span className="lx-part p1">위키미디어 공용</span> · <span className="lx-part p2">홍길동</span> ·{' '}
            <span className="lx-part p3">https://commons.wikimedia.org/…</span>
          </div>
          <div className="lx-legend">
            <span className="lx-part p1">① 사이트 이름</span>
            <span className="lx-part p2">② 만든 사람</span>
            <span className="lx-part p3">③ 주소</span>
          </div>
          <div className="set-note">(예시예요. 홍길동은 지어낸 이름이에요.)</div>
        </div>
      )
    case 'cc':
      return (
        <div className="lx-row">
          <div className="lx-badge">
            <span className="lx-mark">CC0</span>
            <span>조건 없이 써요</span>
          </div>
          <div className="lx-badge">
            <span className="lx-mark">CC BY</span>
            <span>만든 사람 이름을 꼭 써요</span>
          </div>
          <div className="lx-badge">
            <span className="lx-mark">공공누리</span>
            <span>나라에서 나눠 줘요. 표시된 약속을 지켜요</span>
          </div>
          <div className="lx-badge ask">
            <span className="lx-mark">마크 없음</span>
            <span>✋ 선생님께 물어봐요</span>
          </div>
        </div>
      )
    case 'share':
      return (
        <div className="lx-compare">
          <div className="lx-box ok">
            <div className="lx-box-title">🏫 수업 안에서</div>
            <div>✅ 화면으로 보기</div>
            <div>✅ 전자칠판에 띄우기</div>
            <div>✅ 인쇄해서 쓰기</div>
          </div>
          <div className="lx-box ask">
            <div className="lx-box-title">🌐 인터넷에 올리기</div>
            <div>✋ 잠깐!</div>
            <div>👩‍🏫 선생님께 먼저 물어봐요</div>
          </div>
        </div>
      )
    case 'mine':
      return (
        <div className="lx-compare">
          <div className="lx-box ok">
            <div className="lx-box-title">📸 내가 찍은 사진</div>
            <div>🎨 내가 그린 그림</div>
            <div>✅ 내 것이에요</div>
          </div>
          <div className="lx-box ask">
            <div className="lx-box-title">🧒 친구 얼굴이 나왔어요</div>
            <div>💬 "올려도 돼?"</div>
            <div>🙅 "싫어" → 올리지 않아요</div>
          </div>
        </div>
      )
    case 'copy':
      return (
        <div className="lx-compare">
          <div className="lx-box no">
            <div className="lx-box-title">❌ 그대로 베끼기</div>
            <div className="lx-quote">사과는 빨갛고 둥근 모양의 과일이다.</div>
          </div>
          <div className="lx-box ok">
            <div className="lx-box-title">✅ 내 말로 바꿔 쓰기</div>
            <div className="lx-quote">사과는 빨갛고 동그래요.</div>
          </div>
        </div>
      )
  }
}

/** 출처 박사 도장 (그림으로 그림 — 글꼴·이미지 파일 없이) */
export function DoctorStamp({ size = 300 }: { size?: number }) {
  const red = '#c62828'
  return (
    <svg className="stamp-svg" width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="출처 박사 도장">
      <defs>
        <path id="stamp-top" d="M 30 100 A 70 70 0 0 1 170 100" />
        <path id="stamp-bottom" d="M 36 108 A 64 64 0 0 0 164 108" />
      </defs>
      <circle cx="100" cy="100" r="94" fill="none" stroke={red} strokeWidth="6" />
      <circle cx="100" cy="100" r="82" fill="none" stroke={red} strokeWidth="2.5" />
      <text fill={red} fontSize="17" fontWeight="800" letterSpacing="4">
        <textPath href="#stamp-top" startOffset="50%" textAnchor="middle">
          빛나는 사람들
        </textPath>
      </text>
      <text fill={red} fontSize="15" fontWeight="700" letterSpacing="3">
        <textPath href="#stamp-bottom" startOffset="50%" textAnchor="middle">
          ★ 출처를 잘 써요 ★
        </textPath>
      </text>
      <rect x="44" y="76" width="112" height="50" rx="8" fill="none" stroke={red} strokeWidth="3" />
      <text x="100" y="112" fill={red} fontSize="34" fontWeight="900" textAnchor="middle">
        출처 박사
      </text>
    </svg>
  )
}
