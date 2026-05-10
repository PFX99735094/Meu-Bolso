import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import DashboardSummary from '../components/DashboardSummary'
import { AlertCircle, Loader2 } from 'lucide-react'
import { useRecebiveis } from '../hooks/useRecebiveis'
import { useDespesas } from '../hooks/useDespesas'

function Dashboard({ showToast }) {
  const { recebiveis, loading: loadingRecebiveis } = useRecebiveis()
  const { despesas, loading: loadingDespesas } = useDespesas()

  const summary = useMemo(() => {
    if (!recebiveis) return { aReceber: 0, recebido: 0, atrasado: 0 }
    
    const aReceber = recebiveis
      .filter(r => r.status === 'A Receber')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    const recebido = recebiveis
      .filter(r => r.status === 'Pago')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    const atrasado = recebiveis
      .filter(r => r.status === 'Atrasado')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    return { aReceber, recebido, atrasado }
  }, [recebiveis])

  const despesaSummary = useMemo(() => {
    if (!despesas) return { pessoal: 0, profissional: 0, total: 0 }
    
    const pessoal = despesas
      .filter(d => d.tipo === 'Pessoal')
      .reduce((acc, d) => acc + Number(d.valor), 0)
    
    const profissional = despesas
      .filter(d => d.tipo === 'Profissional')
      .reduce((acc, d) => acc + Number(d.valor), 0)
    
    return { pessoal, profissional, total: pessoal + profissional }
  }, [despesas])

  const chartData = useMemo(() => {
    if (!recebiveis) return []
    
    const meses = {}
    recebiveis.forEach(r => {
      const mes = r.data.substring(0, 7)
      if (!meses[mes]) {
        meses[mes] = { name: mes, recebido: 0, atrasado: 0 }
      }
      if (r.status === 'Pago') {
        meses[mes].recebido += Number(r.valor)
      } else if (r.status === 'Atrasado') {
        meses[mes].atrasado += Number(r.valor)
      }
    })
    
    return Object.values(meses).slice(-6)
  }, [recebiveis])

  const pieData = useMemo(() => {
    if (!recebiveis) return []
    
    const recebido = recebiveis
      .filter(r => r.status === 'Pago')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    const aReceber = recebiveis
      .filter(r => r.status === 'A Receber')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    const atrasado = recebiveis
      .filter(r => r.status === 'Atrasado')
      .reduce((acc, r) => acc + Number(r.valor), 0)
    
    return [
      { name: 'Recebido', value: recebido, color: '#10B981' },
      { name: 'A Receber', value: aReceber, color: '#3BAFDA' },
      { name: 'Atrasado', value: atrasado, color: '#EF4444' },
    ].filter(d => d.value > 0)
  }, [recebiveis])

  const plantaoCount = recebiveis?.filter(r => r.status === 'A Receber').length || 0

  if (loadingRecebiveis || loadingDespesas) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-500" size={32} />
      </div>
    )
  }

  return (
    <div className="space-y-6 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500">Visão geral das suas finanças</p>
        </div>
      </div>

      <DashboardSummary
        aReceber={summary.aReceber}
        recebido={summary.recebido}
        atrasado={summary.atrasado}
      />

      {chartData.length > 0 ? (
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Recebimentos Mensais</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={4}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12 }} tickFormatter={(v) => `R$${v/1000}k`} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                />
                <Bar dataKey="recebido" fill="#10B981" radius={[6, 6, 0, 0]} name="Recebido" />
                <Bar dataKey="atrasado" fill="#EF4444" radius={[6, 6, 0, 0]} name="Atrasado" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4 text-xs">
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-green-500" />Recebido</span>
            <span className="flex items-center gap-2"><span className="w-3 h-3 rounded bg-red-500" />Atrasado</span>
          </div>
        </div>
      ) : null}

      {pieData.length > 0 ? (
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Distribuição por Status</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={65}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [`R$ ${value.toLocaleString('pt-BR')}`, '']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {pieData.map((item, i) => (
              <span key={i} className="text-xs flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                {item.name}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {despesas && despesas.length > 0 && (
        <div className="card p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Resumo de Despesas</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-xs text-gray-500">Pessoal</p>
              <p className="text-sm font-bold text-gray-800">R$ {despesaSummary.pessoal.toLocaleString('pt-BR')}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Profissional</p>
              <p className="text-sm font-bold text-gray-800">R$ {despesaSummary.profissional.toLocaleString('pt-BR')}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Total</p>
              <p className="text-sm font-bold text-red-600">R$ {despesaSummary.total.toLocaleString('pt-BR')}</p>
            </div>
          </div>
        </div>
      )}

      {plantaoCount > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex items-start gap-3">
          <AlertCircle className="text-primary-500 shrink-0 mt-0.5" size={20} />
          <div>
            <p className="text-sm font-medium text-gray-700">Resumo</p>
            <p className="text-xs text-gray-600 mt-1">
              Você tem <span className="font-semibold text-primary-600">{plantaoCount} recebíveis</span> aguardando pagamento.
            </p>
          </div>
        </div>
      )}

      {(!recebiveis || recebiveis.length === 0) && (!despesas || despesas.length === 0) && (
        <div className="card p-8 text-center">
          <p className="text-gray-500">Nenhum registro ainda. Comece adicionando recebíveis ou despesas!</p>
        </div>
      )}
    </div>
  )
}

export default Dashboard