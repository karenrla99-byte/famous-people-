import { useEffect, useState } from 'react'
import { Footer, FullscreenButton } from './components/common'
import { Icon } from './components/Icon'
import { SettingsGate } from './components/SettingsGate'
import type { HelpLevel, Person } from './data/types'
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
import type { Topic } from './data/levels'

type Route =
  | { name: 'home' }
  | { name: 'help'; mode: Mode }
  | { name: 'people'; level: HelpLevel }
  | { name: 'topics'; level: HelpLevel }
  | { name: 'follow'; level: HelpLevel; person: Person }
  | { name: 'search'; level: HelpLevel; topic: Topic }
  | { name: 'copyright' }
  | { name: 'settings' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [gateOpen, setGateOpen] = useState(false)

  useEffect(() => {
    void requestPersistentStorage()
  }, [])

  const go = (r: Route) => {
    stopSpeaking()
    setRoute(r)
    window.scrollTo(0, 0)
  }
  const home = () => go({ name: 'home' })

  let screen
  switch (route.name) {
    case 'home':
      screen = <Home onPick={(mode) => go({ name: 'help', mode })} onCopyright={() => go({ name: 'copyright' })} />
      break
    case 'help':
      screen = (
        <HelpLevelSelect
          onBack={home}
          onPick={(level) => go(route.mode === 'follow' ? { name: 'people', level } : { name: 'topics', level })}
        />
      )
      break
    case 'people':
      screen = (
        <PersonSelect
          onBack={() => go({ name: 'help', mode: 'follow' })}
          onPick={(person) => go({ name: 'follow', level: route.level, person })}
        />
      )
      break
    case 'topics':
      screen = (
        <TopicSelect
          onBack={() => go({ name: 'help', mode: 'search' })}
          onPick={(topic) => go({ name: 'search', level: route.level, topic })}
        />
      )
      break
    case 'follow':
      screen = (
        <FollowFlow
          key={route.person.id}
          person={route.person}
          level={route.level}
          onExit={() => go({ name: 'people', level: route.level })}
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
          onExit={() => go({ name: 'topics', level: route.level })}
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
