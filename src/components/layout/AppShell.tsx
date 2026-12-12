import { Outlet } from 'react-router'
import TopBar from './TopBar'
import { useAuth } from '../../auth/AuthContext'
import NicknameScreen from '../auth/NicknameScreen'
import FullPageLoader from '../ui/FullPageLoader'
import { MOCK_MISSIONS } from '../../data/mockMissions'

/** Struttura app: top bar fissa + contenuto a tutta altezza. Al primo login chiede il nickname. */
export default function AppShell() {
  const { ready, needsNickname } = useAuth()
  const publicCount = MOCK_MISSIONS.filter((m) => m.visibility === 'public').length
  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <TopBar globalCount={publicCount} />
      <main className="min-h-0 flex-1">{!ready ? <FullPageLoader /> : needsNickname ? <NicknameScreen /> : <Outlet />}</main>
    </div>
  )
}
