import { Wallet, CheckCircle, Clock } from 'lucide-react'

function DashboardSummary({ aReceber, recebido, atrasado }) {
  const cards = [
    { label: 'A Receber', value: aReceber, icon: Wallet, color: 'text-primary-500', bg: 'bg-primary-50' },
    { label: 'Recebido', value: recebido, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
    { label: 'Atrasado', value: atrasado, icon: Clock, color: 'text-red-500', bg: 'bg-red-50' },
  ]

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map((card, index) => (
        <div key={index} className="card flex flex-col items-center text-center p-4">
          <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-2`}>
            <card.icon className={card.color} size={20} />
          </div>
          <span className="text-xs text-gray-500 font-medium">{card.label}</span>
          <span className="text-sm font-bold text-gray-800 mt-1">{formatCurrency(card.value)}</span>
        </div>
      ))}
    </div>
  )
}

export default DashboardSummary