import { Building2, Calendar, DollarSign, Check } from 'lucide-react'
import StatusBadge from './StatusBadge'

function PlantaoCard({ plantao, onMarcarPago, animatingId }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const isPago = plantao.status === 'Pago'

  return (
    <div className={`card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 animate-fade-in ${animatingId === plantao.id ? 'animate-highlight' : ''}`}>
      <div className="flex-1 grid grid-cols-2 sm:flex sm:items-center sm:gap-4 gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center">
            <Building2 size={16} className="text-gray-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-800">{plantao.hospital}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <span className="text-xs text-gray-600">{formatDate(plantao.data)}</span>
        </div>

        <div className="flex items-center gap-2">
          <DollarSign size={14} className="text-gray-400" />
          <span className="text-sm font-bold text-gray-800">{formatCurrency(plantao.valor)}</span>
        </div>

        <StatusBadge status={plantao.status} />
      </div>

      {!isPago && (
        <button
          onClick={() => onMarcarPago(plantao.id)}
          className="btn btn-primary flex items-center gap-2 text-sm py-2.5"
        >
          <Check size={16} />
          <span className="hidden sm:inline">Marcar Pago</span>
        </button>
      )}
    </div>
  )
}

export default PlantaoCard