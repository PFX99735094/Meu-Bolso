import { useState, useMemo } from 'react'
import { Plus, Wallet, TrendingUp, DollarSign, Building2, Calendar, FileText, Trash2, Car, Utensils, BookOpen, Receipt, X, ChevronDown, Loader2 } from 'lucide-react'
import { useDespesas } from '../hooks/useDespesas'

const categorias = ['Combustível', 'Alimentação', 'Curso', 'Imposto', 'Transporte', 'Material', 'Aluguel', 'Seguro', 'Outro']

const meses = [
  { value: 'todos', label: 'Todos os meses' },
  { value: '2025-05', label: 'Maio 2025' },
  { value: '2025-04', label: 'Abril 2025' },
  { value: '2025-03', label: 'Março 2025' },
  { value: '2025-02', label: 'Fevereiro 2025' },
]

function Despesas({ showToast }) {
  const { despesas, loading, addDespesa, deleteDespesa } = useDespesas()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [filterTipo, setFilterTipo] = useState('Todos')
  const [filterMonth, setFilterMonth] = useState('todos')

  const [formData, setFormData] = useState({
    descricao: '',
    categoria: '',
    tipo: 'Pessoal',
    valor: '',
    data: '',
    obs: '',
  })

  const filteredDespesas = useMemo(() => {
    let result = despesas || []
    if (filterTipo !== 'Todos') {
      result = result.filter(d => d.tipo === filterTipo)
    }
    if (filterMonth !== 'todos') {
      result = result.filter(d => d.data.startsWith(filterMonth))
    }
    return result
  }, [despesas, filterTipo, filterMonth])

  const summary = useMemo(() => {
    if (!despesas) return { pessoal: 0, profissional: 0, total: 0 }
    const pessoal = despesas.filter(d => d.tipo === 'Pessoal').reduce((acc, d) => acc + Number(d.valor), 0)
    const profissional = despesas.filter(d => d.tipo === 'Profissional').reduce((acc, d) => acc + Number(d.valor), 0)
    return {
      pessoal,
      profissional,
      total: pessoal + profissional,
    }
  }, [despesas])

  const handleExcluir = async (id) => {
    try {
      await deleteDespesa(id)
      showToast('Despesa excluída com sucesso')
    } catch (error) {
      showToast('Erro ao excluir: ' + error.message, 'error')
    }
  }

  const handleNovaDespesa = async (e) => {
    e.preventDefault()
    try {
      await addDespesa({
        descricao: formData.descricao,
        categoria: formData.categoria,
        tipo: formData.tipo,
        valor: parseFloat(formData.valor),
        data: formData.data,
        obs: formData.obs,
      })
      showToast('Nova despesa cadastrada com sucesso')
      setFormData({ descricao: '', categoria: '', tipo: 'Pessoal', valor: '', data: '', obs: '' })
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

  const getCategoriaIcon = (categoria) => {
    const icons = {
      'Combustível': Car,
      'Alimentação': Utensils,
      'Curso': BookOpen,
      'Imposto': Receipt,
      'Transporte': Car,
      'Material': BookOpen,
      'Aluguel': Building2,
      'Outro': FileText,
    }
    const Icon = icons[categoria] || FileText
    return <Icon size={16} />
  }

  const getCategoriaColor = (categoria) => {
    const colors = {
      'Combustível': 'bg-orange-50 text-orange-600',
      'Alimentação': 'bg-yellow-50 text-yellow-600',
      'Curso': 'bg-purple-50 text-purple-600',
      'Imposto': 'bg-red-50 text-red-600',
      'Transporte': 'bg-blue-50 text-blue-600',
      'Material': 'bg-green-50 text-green-600',
      'Aluguel': 'bg-gray-50 text-gray-600',
      'Outro': 'bg-gray-50 text-gray-600',
    }
    return colors[categoria] || 'bg-gray-50 text-gray-600'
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
          <h1 className="text-xl font-bold text-gray-800">Despesas e Custos</h1>
          <p className="text-sm text-gray-500">Gerencie suas despesas médicas</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary flex items-center gap-2">
          <Plus size={18} />
          Nova Despesa
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center mb-2">
            <Wallet className="text-purple-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">Pessoal</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.pessoal)}</span>
        </div>
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-2">
            <TrendingUp className="text-primary-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">Profissional</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.profissional)}</span>
        </div>
        <div className="card flex flex-col items-center text-center p-4">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center mb-2">
            <DollarSign className="text-red-500" size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">Total do Mês</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(summary.total)}</span>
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
          <button
            onClick={() => setFilterTipo('Todos')}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filterTipo === 'Todos' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setFilterTipo('Pessoal')}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filterTipo === 'Pessoal' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Pessoal
          </button>
          <button
            onClick={() => setFilterTipo('Profissional')}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filterTipo === 'Profissional' ? 'bg-primary-500 text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Profissional
          </button>
        </div>
      </div>

      {filteredDespesas.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500">Nenhuma despesa registrada ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDespesas.map(despesa => (
            <div key={despesa.id} className="card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 animate-fade-in">
              <div className="flex-1 grid grid-cols-2 sm:flex sm:items-center sm:gap-4 gap-3">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${getCategoriaColor(despesa.categoria)}`}>
                    {getCategoriaIcon(despesa.categoria)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{despesa.descricao}</p>
                    <p className="text-xs text-gray-500">{despesa.categoria}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${despesa.tipo === 'Pessoal' ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                  {despesa.tipo}
                </span>
                <div className="flex items-center gap-2">
                  <Calendar size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-600">{formatDate(despesa.data)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign size={14} className="text-gray-400" />
                  <span className="text-sm font-bold text-gray-800">{formatCurrency(despesa.valor)}</span>
                </div>
              </div>
              <button
                onClick={() => handleExcluir(despesa.id)}
                className="btn btn-secondary flex items-center gap-2 text-sm py-2.5 text-red-500 hover:bg-red-50"
              >
                <Trash2 size={16} />
                <span className="hidden sm:inline">Excluir</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Nova Despesa</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleNovaDespesa} className="space-y-4">
              <div>
                <label className="label flex items-center gap-2">
                  <FileText size={16} className="text-gray-400" />
                  Descrição
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Ex: Combustível, Curso..."
                  value={formData.descricao}
                  onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Categoria</label>
                <select
                  className="input"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  required
                >
                  <option value="">Selecione...</option>
                  {categorias.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Tipo</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="tipo"
                      value="Pessoal"
                      checked={formData.tipo === 'Pessoal'}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                      className="w-4 h-4 text-primary-500"
                    />
                    <span className="text-sm text-gray-700">Pessoal</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="tipo"
                      value="Profissional"
                      checked={formData.tipo === 'Profissional'}
                      onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                      className="w-4 h-4 text-primary-500"
                    />
                    <span className="text-sm text-gray-700">Profissional</span>
                  </label>
                </div>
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

export default Despesas