import { useState, useMemo } from 'react'
import { Plus, Wallet, CheckCircle, Clock, Building2, Calendar, DollarSign, X, ChevronDown, Loader2 } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'
import { useRecebiveis } from '../hooks/useRecebiveis'

const meses = [
  { value: 'todos', label: 'Todos os meses' },
  { value: '2025-05', label: 'Maio 2025' },
  { value: '2025-04', label: 'Abril 2025' },
  { value: '2025-03', label: 'Março 2025' },
  { value: '2025-02', label: 'Fevereiro 2025' },
]

function Recebiveis({ showToast }) {
  const { recebiveis, loading, addRecebivel, updateRecebivel } = useRecebiveis()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [animatingId, setAnimatingId] = useState(null)
  const [filterStatus, setFilterStatus] = useState('Todos')
  const [filterMonth, setFilterMonth] = useState('todos')

  const [formData, setFormData] = useState({
cliente: '',
    valor: '',
    data: '',
    status: 'A Receber',
    obs: '',
  })

  const filteredRecebiveis = useMemo(() => {
    let result = recebiveis || []
    if (filterStatus !== 'Todos') {
      result = result.filter(r => r.status === filterStatus)
    }
    if (filterMonth !== 'todos') {
      result = result.filter(r => r.data.startsWith(filterMonth))
    }
    return result
  }, [recebiveis, filterStatus, filterMonth])

  const summary = useMemo(() => {
    if (!recebiveis) return { aReceber: 0, recebido: 0, atrasado: 0 }
    const aReceber = recebiveis.filter(r => r.status === 'A Receber').reduce((acc, r) => acc + Number(r.valor), 0)
    const recebido = recebiveis.filter(r => r.status === 'Pago').reduce((acc, r) => acc + Number(r.valor), 0)
    const atrasado = recebiveis.filter(r => r.status === 'Atrasado').reduce((acc, r) => acc + Number(r.valor), 0)
    return { aReceber, recebido, atrasado }
  }, [recebiveis])

  const handleMarcarPago = async (id) => {
    try {
      await updateRecebivel(id, { status: 'Pago' })
      setAnimatingId(id)
      showToast('Recebível atualizado com sucesso')
      setTimeout(() => setAnimatingId(null), 1000)
    } catch (error) {
      showToast('Erro ao atualizar: ' + error.message, 'error')
    }
  }

  const handleNovoRecebivel = async (e) => {
    e.preventDefault()
    try {
      await addRecebivel({
        cliente: formData.cliente,
        valor: parseFloat(formData.valor),
        data: formData.data,
        status: formData.status,
        obs: formData.obs,
      })
      showToast('Novo recebível cadastrado com sucesso')
      setFormData({ cliente: '', valor: '', data: '', status: 'A Receber', obs: '' })
      setIsModalOpen(false)
    } catch (error) {
      showToast('Erro ao cadastrar: ' + error.message, 'error')
    }
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Recebíveis</h1>
          <p className="text-sm text-gray-500">Gerencie suas entradas e recebimentos</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary flex items-center gap-2">
          <Plus size={18} />
          Novo Recebível
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-2">
            <Wallet className="text-primary-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">A Receber</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.aReceber)}</span>
        </div>
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center mb-2">
            <CheckCircle className="text-green-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">Recebido</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.recebido)}</span>
        </div>
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-2">
            <Clock className="text-red-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">Atrasado</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.atrasado)}</span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative">
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="input appearance-none pr-10 cursor-pointer"
          >
            {meses.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
        </div>
        
        <div className="flex gap-2 overflow-x-auto">
          {['Todos', 'A Receber', 'Pago', 'Atrasado'].map(f => (
            <button
              key={f}
              onClick={() => setFilterStatus(f)}
              className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                filterStatus === f
                  ? 'bg-primary-500 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {filteredRecebiveis.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500">Nenhum recebível cadastrado ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredRecebiveis.map(recebivel => (
            <div key={recebivel.id} className={`card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 animate-fade-in ${animatingId === recebivel.id ? 'animate-highlight' : ''}`}>
              <div className="flex-1 grid grid-cols-2 sm:flex sm:items-center sm:gap-4 gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center">
                    <Building2 size={16} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{recebivel.cliente}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-600">{formatDate(recebivel.data)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign size={14} className="text-gray-400" />
                  <span className="text-sm font-bold text-gray-800">{formatCurrency(recebivel.valor)}</span>
                </div>
                <StatusBadge status={recebivel.status} />
              </div>
              {recebivel.status !== 'Pago' && (
                <button
                  onClick={() => handleMarcarPago(recebivel.id)}
                  className="btn btn-primary flex items-center gap-2 text-sm py-2.5"
                >
                  <CheckCircle size={16} />
                  <span className="hidden sm:inline">Marcar Pago</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Novo Recebível</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleNovoRecebivel} className="space-y-4">
              <div>
                <label className="label flex items-center gap-2">
                  <Building2 size={16} className="text-gray-400" />
                  Cliente / Empresa
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Nome do cliente ou empresa"
                  value={formData.cliente}
                  onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label flex items-center gap-2">
                  <DollarSign size={16} className="text-gray-400" />
                  Valor
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">R$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="input pl-10"
                    placeholder="0,00"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label flex items-center gap-2">
                  <Calendar size={16} className="text-gray-400" />
                  Data
                </label>
                <input
                  type="date"
                  className="input"
                  value={formData.data}
                  onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Status Inicial</label>
                <select
                  className="input"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="A Receber">A Receber</option>
                  <option value="Pago">Pago</option>
                  <option value="Atrasado">Atrasado</option>
                </select>
              </div>
              <div>
                <label className="label">Observações</label>
                <textarea
                  className="input min-h-[80px] resize-none"
                  placeholder="Observações opcionais..."
                  value={formData.obs}
                  onChange={(e) => setFormData({ ...formData, obs: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary flex-1">
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary flex-1">
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Recebiveis