import { useState } from 'react'
import { X, Building2, DollarSign, Calendar } from 'lucide-react'

function NewPlantaoModal({ isOpen, onClose, onSave }) {
  const [formData, setFormData] = useState({
    hospital: '',
    valor: '',
    data: '',
    status: 'A Receber',
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSave({
      ...formData,
      valor: parseFloat(formData.valor),
    })
    setFormData({ hospital: '', valor: '', data: '', status: 'A Receber' })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-800">Novo Plantão</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label flex items-center gap-2">
              <Building2 size={16} className="text-gray-400" />
              Hospital
            </label>
            <input
              type="text"
              className="input"
              placeholder="Nome do hospital"
              value={formData.hospital}
              onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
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

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn btn-secondary flex-1">
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary flex-1">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewPlantaoModal