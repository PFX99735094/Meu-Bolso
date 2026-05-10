import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function TestSupabase() {
  const [status, setStatus] = useState('Testando...')
  const [data, setData] = useState(null)

  useEffect(() => {
    async function testConnection() {
      try {
        const { data, error } = await supabase.from('plantoes').select('*').limit(1)
        if (error) {
          setStatus('Erro: ' + error.message)
        } else {
          setStatus('✓ Conexão OK!')
          setData(data)
        }
      } catch (err) {
        setStatus('Erro: ' + err.message)
      }
    }
    testConnection()
  }, [])

  return (
    <div className="card p-8 text-center">
      <h2 className="text-lg font-semibold mb-4">Teste de Conexão Supabase</h2>
      <p className={`text-lg font-medium ${status.includes('OK') ? 'text-green-500' : 'text-red-500'}`}>
        {status}
      </p>
      {data !== null && (
        <p className="text-sm text-gray-500 mt-2">Dados retornados: {JSON.stringify(data)}</p>
      )}
    </div>
  )
}

export default TestSupabase