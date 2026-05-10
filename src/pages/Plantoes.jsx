import { useState, useMemo } from 'react'
import { Plus } from 'lucide-react'
import PlantaoCard from '../components/PlantaoCard'
import NewPlantaoModal from '../components/NewPlantaoModal'
import StatusBadge from '../components/StatusBadge'

const initialPlantoes = [
  { id: 1, hospital: 'Hospital São Lucas', data: '2025-05-10', valor: 1200, status: 'A Receber' },
  { id: 2, hospital: 'Hospital Sírio-Libanês', data: '2025-05-08', valor: 2500, status: 'Pago' },
  { id: 3, hospital: 'Hospital Albert Einstein', data: '2025-05-05', valor: 1800, status: 'Atrasado' },
  { id: 4, hospital: 'Hospital Copa D\'Or', data: '2025-04-28', valor: 1500, status: 'Pago' },
  { id: 5, hospital: 'Hospital Ventri', data: '2025-04-25', valor: 900, status: 'A Receber' },
]

function Plantoes({ showToast }) {
  const [plantoes, setPlantoes] = useState(initialPlantoes)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [animatingId, setAnimatingId] = useState(null)
  const [filter, setFilter] = useState('Todos')

  const filteredPlantoes = useMemo(() => {
    if (filter === 'Todos') return plantoes
    return plantoes.filter(p => p.status === filter)
  }, [plantoes, filter])

  const handleMarcarPago = (id) => {
    setPlantoes(plantoes.map(p => p.id === id ? { ...p, status: 'Pago' } : p))
    setAnimatingId(id)
    showToast('Plantão atualizado com sucesso')
    setTimeout(() => setAnimatingId(null), 1000)
  }

  const handleNovoPlantao = (novoPlantao) => {
    const plantao = {
      id: Date.now(),
      ...novoPlantao,
    }
    setPlantoes([plantao, ...plantoes])
    showToast('Novo plantão cadastrado com sucesso')
  }

  const statusCounts = useMemo(() => {
    return {
      Todos: plantoes.length,
      'A Receber': plantoes.filter(p => p.status === 'A Receber').length,
      Pago: plantoes.filter(p => p.status === 'Pago').length,
      Atrasado: plantoes.filter(p => p.status === 'Atrasado').length,
    }
  }, [plantoes])

  const filters = ['Todos', 'A Receber', 'Pago', 'Atrasado']

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Plantões</h1>
          <p className="text-sm text-gray-500">Gerencie seus plantões e recebimentos</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary flex items-center gap-2">
          <Plus size={18} />
          Novo Plantão
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4">
        {filters.map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              filter === f
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {f} ({statusCounts[f]})
          </button>
        ))}
      </div>

      {filteredPlantoes.length === 0 ? (
        <div className="card p-8 text-center">
          <p className="text-gray-500">Nenhum plantão cadastrado ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredPlantoes.map(plantao => (
            <PlantaoCard
              key={plantao.id}
              plantao={plantao}
              onMarcarPago={handleMarcarPago}
              animatingId={animatingId}
            />
          ))}
        </div>
      )}

      <NewPlantaoModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleNovoPlantao}
      />
    </div>
  )
}

export default Plantoes