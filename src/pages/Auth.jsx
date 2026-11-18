import { useState } from 'react'
import { Mail, Lock, User, Phone, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

function Auth({ showToast }) {
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const location = useLocation()
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nome: '',
    telefone: '',
  })

  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()
  const from = location.state?.from?.pathname || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isLogin) {
        await signIn(formData.email, formData.password)
        showToast('Bem-vindo de volta!', 'success')
        navigate(from, { replace: true })
        return
      }

      await signUp(formData.email, formData.password)

      showToast('Conta criada com sucesso! Bem-vindo!', 'success')
      navigate(from, { replace: true })
    } catch (err) {
      let mensagem = err.message || 'Erro ao processar'

      if (mensagem.includes('rate limit')) {
        mensagem = 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'
      } else if (mensagem.includes('Invalid login credentials')) {
        mensagem = 'Email ou senha incorretos. Verifique e tente novamente.'
      } else if (mensagem === 'EMAIL_CONFIRMATION_REQUIRED' || mensagem.includes('Email not confirmed')) {
        mensagem = 'Não foi possível iniciar a sessão. Desative "Confirm email" em Authentication > Sign In / Providers do Supabase.'
      } else if (mensagem.includes('User already registered')) {
        mensagem = 'Este email já está cadastrado. Faça login ou use outro email.'
      } else if (mensagem.includes('duplicate key value violates unique constraint')) {
        mensagem = 'Este email já está cadastrado. Faça login ou use outro email.'
      }

      setError(mensagem)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">GF</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Gestão Financeira</h1>
          <p className="text-gray-500 mt-1">Controle seus gastos e receitas</p>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-6 text-center">
            {isLogin ? 'Entrar' : 'Criar Conta'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="label flex items-center gap-2">
                    <User size={16} className="text-gray-400" />
                    Nome completo
                  </label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Seu nome"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label flex items-center gap-2">
                    <Phone size={16} className="text-gray-400" />
                    Telefone
                  </label>
                  <input
                    type="tel"
                    className="input"
                    placeholder="(00) 00000-0000"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  />
                </div>
              </>
            )}

            <div>
              <label className="label flex items-center gap-2">
                <Mail size={16} className="text-gray-400" />
                Email
              </label>
              <input
                type="email"
                className="input"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="label flex items-center gap-2">
                <Lock size={16} className="text-gray-400" />
                Senha
              </label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                minLength={6}
              />
            </div>

            {isLogin && (
              <div className="text-right">
                <a href="/recover-password" className="text-xs text-primary-500 hover:underline">
                  Esqueci minha senha
                </a>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isLogin ? 'Entrar' : 'Criar Conta'}
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-sm text-primary-500 hover:underline"
            >
              {isLogin ? 'Não tem conta? Criar' : 'Já tem conta? Entrar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Auth