import { Outlet } from 'react-router'
import TopBar from './TopBar'
import { MOCK_MISSIONS, MOCK_USER } from '../../data/mockMissions'

/** Struttura app: top bar fissa + contenuto a tutta altezza. */
export default function AppShell() {
  const publicCount = MOCK_MISSIONS.filter((m) => m.visibility === 'public').length
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TopBar globalCount={publicCount} nickname={MOCK_USER.nickname} />
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  )
}
