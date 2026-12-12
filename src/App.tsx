import { BrowserRouter, Route, Routes } from 'react-router'
import AuthProvider from './auth/AuthProvider'
import AppShell from './components/layout/AppShell'
import RequireAuth from './components/auth/RequireAuth'
import ToastProvider from './components/ui/ToastProvider'
import MissioniPage from './pages/MissioniPage'
import GlobalePage from './pages/GlobalePage'
import FotocameraPage from './pages/FotocameraPage'
import MissionPage from './pages/MissionPage'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<MissioniPage />} />
              <Route path="globale" element={<GlobalePage />} />
              <Route path="fotocamera" element={<FotocameraPage />} />
              <Route path="m/:slug" element={<MissionPage />} />
              <Route path="accedi" element={<LoginPage />} />
              <Route
                path="profilo"
                element={
                  <RequireAuth>
                    <ProfilePage />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  )
}
