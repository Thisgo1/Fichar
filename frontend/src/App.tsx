import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider } from './auth/auth-context'
import { ProtectedRoute } from './components/protected-route'
import { ThemeToggle } from './components/theme-toggle'
import { CompendioPage } from './pages/compendio-page'
import { ContaPage } from './pages/conta-page'
import { EntrarMesaPage } from './pages/entrar-mesa-page'
import { ForgotPasswordPage } from './pages/forgot-password-page'
import { HomePage } from './pages/home-page'
import { PrivacyPage, TermsPage } from './pages/legal-pages'
import { LoginPage } from './pages/login-page'
import { MesaAoVivoPage } from './pages/mesa-ao-vivo-page'
import { MesaLobbyPage } from './pages/mesa-lobby-page'
import { MesasPage } from './pages/mesas-page'
import { PixelCreatorPage } from './pages/pixel-creator-page'
import { RegisterPage } from './pages/register-page'
import { ResetPasswordPage } from './pages/reset-password-page'
import { SheetFormPage } from './pages/sheet-form-page'
import { SheetViewPage } from './pages/sheet-view-page'
import { SheetsPage } from './pages/sheets-page'
import { VerifyEmailPage } from './pages/verify-email-page'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <div key={location.pathname} className="animate-page-enter">
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/termos" element={<TermsPage />} />
        <Route path="/privacidade" element={<PrivacyPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/sheets" element={<SheetsPage />} />
          <Route path="/sheets/new" element={<SheetFormPage />} />
          <Route path="/sheets/:id" element={<SheetViewPage />} />
          <Route path="/sheets/:id/edit" element={<SheetFormPage />} />
          <Route path="/mesas" element={<MesasPage />} />
          <Route path="/compendio" element={<CompendioPage />} />
          <Route path="/montador" element={<PixelCreatorPage />} />
          <Route path="/mesas/entrar/:code" element={<EntrarMesaPage />} />
          <Route path="/mesas/:id" element={<MesaLobbyPage />} />
          <Route path="/mesas/:id/ao-vivo" element={<MesaAoVivoPage />} />
          <Route path="/conta" element={<ContaPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AnimatedRoutes />
        <ThemeToggle />
      </AuthProvider>
    </BrowserRouter>
  )
}
