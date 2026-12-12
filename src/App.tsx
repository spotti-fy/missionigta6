import { BrowserRouter, Route, Routes } from 'react-router'
import AppShell from './components/layout/AppShell'
import ToastProvider from './components/ui/ToastProvider'
import MissioniPage from './pages/MissioniPage'
import GlobalePage from './pages/GlobalePage'
import FotocameraPage from './pages/FotocameraPage'
import MissionPage from './pages/MissionPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<MissioniPage />} />
            <Route path="globale" element={<GlobalePage />} />
            <Route path="fotocamera" element={<FotocameraPage />} />
            <Route path="m/:slug" element={<MissionPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
