import { Component, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import HeaderBar from './components/HeaderBar'
import Dashboard from './pages/Dashboard'
import Recebiveis from './pages/Recebiveis'
import Despesas from './pages/Despesas'
import Perfil from './pages/Perfil'
import Auth from './pages/Auth'
import RecoverPassword from './pages/RecoverPassword'
import ResetPassword from './pages/ResetPassword'
import Toast from './components/Toast'
import { supabaseConfigError } from './lib/supabase'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Erro inesperado na aplicação:', error, errorInfo)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="card max-w-lg p-6 text-center">
            <h1 className="text-lg font-semibold text-gray-800">Não foi possível carregar a aplicação</h1>
            <p className="mt-2 text-sm text-gray-600">{this.state.error.message}</p>
            <button className="btn btn-primary mt-5" onClick={() => window.location.reload()}>
              Tentar novamente
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

function ConfigurationNotice() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="card max-w-lg p-6">
        <h1 className="text-lg font-semibold text-gray-800">Configuração do Supabase necessária</h1>
        <p className="mt-2 text-sm text-gray-600">{supabaseConfigError}</p>
        <p className="mt-3 text-sm text-gray-600">
          Copie <code className="font-semibold">.env.example</code> para <code className="font-semibold">.env</code>,
          preencha as credenciais e reinicie o servidor.
        </p>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }

  return children
}

function AppContent() {
  const [isDesktop, setIsDesktop] = useState(false)
  const [toast, setToast] = useState(null)
  const { user } = useAuth()

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {user && <HeaderBar isDesktop={isDesktop} onToggleDesktop={() => setIsDesktop(!isDesktop)} />}
      
      <main className={`mx-auto px-4 ${user ? 'pt-32' : 'pt-0'} pb-6 transition-all duration-300 ${isDesktop ? 'max-w-4xl' : 'max-w-full'}`}>
        <Routes>
          <Route path="/auth" element={!user ? <Auth showToast={showToast} /> : <Navigate to="/" replace />} />
          <Route path="/recover-password" element={!user ? <RecoverPassword /> : <Navigate to="/" replace />} />
          <Route path="/auth/reset-password" element={!user ? <ResetPassword /> : <Navigate to="/" replace />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard showToast={showToast} />
            </ProtectedRoute>
          } />
          <Route path="/recebiveis" element={
            <ProtectedRoute>
              <Recebiveis showToast={showToast} />
            </ProtectedRoute>
          } />
          <Route path="/despesas" element={
            <ProtectedRoute>
              <Despesas showToast={showToast} />
            </ProtectedRoute>
          } />
          <Route path="/perfil" element={
            <ProtectedRoute>
              <Perfil showToast={showToast} />
            </ProtectedRoute>
          } />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  )
}

function App() {
  if (supabaseConfigError) {
    return <ConfigurationNotice />
  }

  return (
    <AppErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </AppErrorBoundary>
  )
}

export default App