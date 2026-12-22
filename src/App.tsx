import { useEffect, useRef, useState } from 'react'
import { Footer, FullscreenButton } from './components/common'
import { Icon } from './components/Icon'
import { SettingsGate } from './components/SettingsGate'
import type { HelpLevel, Person } from './data/types'
import { installPressMotion, motionReduced, PICK_MS } from './lib/motion'
import { useVisiblePeople } from './lib/people'
import { stopSpeaking } from './lib/speech'
import { requestPersistentStorage } from './lib/storage'
import { SearchFlow } from './screens/search/SearchFlow'
import { CopyrightLesson } from './screens/copyright/CopyrightLesson'
import { FollowFlow } from './screens/follow/FollowFlow'
import { HelpLevelSelect } from './screens/HelpLevelSelect'
import { Home, type Mode } from './screens/Home'
import { PersonSelect } from './screens/PersonSelect'
import { SettingsScreen } from './screens/SettingsScreen'
import { TopicSelect } from './screens/TopicSelect'
import { topicsWithPeople, type Topic } from './data/levels'

type Route =
  | { name: 'home' }
  | { name: 'help'; mode: Mode }
  | { name: 'topics'; mode: Mode; level: HelpLevel }
  | { name: 'people'; level: HelpLevel; topic: Topic }
  | { name: 'follow'; level: HelpLevel; topic: Topic; person: Person }
  | { name: 'search'; level: HelpLevel; topic: Topic }
  | { name: 'copyright' }
  | { name: 'settings' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [gateOpen, setGateOpen] = useState(false)
  const visiblePeople = useVisiblePeople()
  const pickTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    void requestPersistentStorage()
  }, [])

  useEffect(() => installPressMotion(), [])

  const go = (r: Route) => {
    window.clearTimeout(pickTimer.current)
    stopSpeaking()
    setRoute(r)
    window.scrollTo(0, 0)
  }
  /** 카드를 골랐을 때: 그림이 튀는 것을 잠깐 보여 주고 넘어간다 */
  const pick = (r: Route) => {
    if (motionReduced()) return go(r)
    window.clearTimeout(pickTimer.current)
    pickTimer.current = window.setTimeout(() => go(r), PICK_MS)
  }
  const home = () => go({ name: 'home' })

  let screen
  switch (route.name) {
    case 'home':
      screen = <Home onPick={(mode) => pick({ name: 'help', mode })} onCopyright={() => pick({ name: 'copyright' })} />
      break
    case 'help':
      screen = (
        <HelpLevelSelect
          onBack={home}
          onPick={(level) => pick({ name: 'topics', mode: route.mode, level })}
        />
      )
      break
    case 'people':
      screen = (
        <PersonSelect
          topic={route.topic}
          onBack={() => go({ name: 'topics', mode: 'follow', level: route.level })}
          onPick={(person) => pick({ ...route, name: 'follow', person })}
        />
      )
      break
    case 'topics':
      screen = (
        <TopicSelect
          key={route.mode}
          title={route.mode === 'follow' ? '어떤 사람을 알아볼까요?' : '어떤 사람을 찾아볼까요?'}
          topics={route.mode === 'follow' ? topicsWithPeople(visiblePeople) : undefined}
          onBack={() => go({ name: 'help', mode: route.mode })}
          onPick={(topic) => pick({ name: route.mode === 'follow' ? 'people' : 'search', level: route.level, topic })}
        />
      )
      break
    case 'follow':
      screen = (
        <FollowFlow
          key={route.person.id}
          person={route.person}
          level={route.level}
          onExit={() => go({ name: 'people', level: route.level, topic: route.topic })}
          onHome={home}
        />
      )
      break
    case 'search':
      screen = (
        <SearchFlow
          key={route.topic.id}
          topic={route.topic}
          level={route.level}
          onExit={() => go({ name: 'topics', mode: 'search', level: route.level })}
          onHome={home}
        />
      )
      break
    case 'copyright':
      screen = <CopyrightLesson onHome={home} />
      break
    case 'settings':
      screen = <SettingsScreen onBack={home} />
      break
  }

  return (
    <div className="app">
      <header className="topbar">
        <FullscreenButton />
        {route.name !== 'home' && route.name !== 'settings' && (
          <button type="button" className="corner-btn home-btn" onClick={home} aria-label="처음으로">
            <Icon name="home" />
            <span className="corner-label">처음</span>
          </button>
        )}
        {route.name !== 'settings' && (
          <button type="button" className="corner-btn settings-btn" onClick={() => setGateOpen(true)} aria-label="설정">
            <Icon name="gear" />
            <span className="corner-label">설정</span>
          </button>
        )}
      </header>

      <main className="main">{screen}</main>

      <Footer linkable={route.name === 'home'} />

      {gateOpen && (
        <SettingsGate
          onCancel={() => setGateOpen(false)}
          onPass={() => {
            setGateOpen(false)
            go({ name: 'settings' })
          }}
        />
      )}
    </div>
  )
}
