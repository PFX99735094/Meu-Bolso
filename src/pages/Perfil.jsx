import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, CreditCard, Bell, Settings, HelpCircle, X, Loader2, LogOut, Edit3 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useUserProfile } from '../hooks/useUserProfile'

function Perfil({ showToast }) {
  const { user, signOut } = useAuth()
  const { profile, loading, updateProfile } = useUserProfile()
  const navigate = useNavigate()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
  })

  const menuItems = [
    { icon: CreditCard, label: 'Métodos de Pagamento', badge: 'Em breve' },
    { icon: Settings, label: 'Configurações', badge: null },
    { icon: HelpCircle, label: 'Ajuda e Suporte', badge: null },
  ]

  const openEditModal = () => {
    setFormData({
      nome: profile?.nome || '',
      telefone: profile?.telefone || '',
    })
    setIsModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateProfile(formData)
      showToast('Perfil atualizado com sucesso')
      setIsModalOpen(false)
    } catch (error) {
      showToast('Erro ao atualizar: ' + error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/auth', { replace: true })
    } catch (error) {
      showToast('Erro ao sair: ' + error.message, 'error')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-500" size={32} />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20">
      <div>
        <h1 className="text-xl font-bold text-gray-800">Perfil</h1>
        <p className="text-sm text-gray-500">Suas informações e configurações</p>
      </div>

      <div className="card p-6 text-center relative">
        <button
          onClick={openEditModal}
          className="absolute top-4 right-4 p-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors"
        >
          <Edit3 size={16} className="text-gray-600" />
        </button>
        
        <div className="w-20 h-20 mx-auto bg-primary-50 rounded-full flex items-center justify-center mb-4">
          <User size={40} className="text-primary-500" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">
          {profile?.nome || 'Usuário'}
        </h2>
        <p className="text-sm text-gray-500">Conta Pessoal</p>
      </div>

      <div className="card p-4 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">Informações de Contato</h3>
        
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
            <Mail size={18} className="text-gray-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Email</p>
            <p className="text-sm text-gray-800">{user?.email || '-'}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
            <Phone size={18} className="text-gray-400" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Telefone</p>
            <p className="text-sm text-gray-800">{profile?.telefone || 'Não cadastrado'}</p>
          </div>
        </div>
      </div>

      <div className="card p-2">
        {menuItems.map((item, index) => (
          <button
            key={index}
            className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                <item.icon size={18} className="text-gray-500" />
              </div>
              <span className="text-sm font-medium text-gray-700">{item.label}</span>
            </div>
            {item.badge ? (
              <span className="text-xs px-2 py-1 bg-gray-100 text-gray-500 rounded-full">{item.badge}</span>
            ) : (
              <span className="text-gray-400">›</span>
            )}
          </button>
        ))}
      </div>

      <button
        onClick={handleSignOut}
        className="w-full btn btn-secondary flex items-center justify-center gap-2"
      >
        <LogOut size={18} />
        Sair da Conta
      </button>

      <div className="text-center text-xs text-gray-400">
        <p>Gestão Financeira v1.0</p>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Editar Perfil</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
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
                  required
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
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary flex-1">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="btn btn-primary flex-1 flex items-center justify-center gap-2">
                  {saving ? <Loader2 className="animate-spin" size={18} /> : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Perfil