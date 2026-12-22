import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts.css'
import './index.css'
import './follow.css'
import './lesson.css'
import './search.css'
import './components/sheet/sheet.css'
import './neu.css'
import './story.css'
import './motion.css'
import App from './App.tsx'
import { SettingsProvider } from './lib/settings.tsx'
import { PrintProvider } from './components/sheet/PrintRoot.tsx'
import { PeopleProvider } from './lib/people.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <PeopleProvider>
        <PrintProvider>
          <App />
        </PrintProvider>
      </PeopleProvider>
    </SettingsProvider>
  </StrictMode>,
)
