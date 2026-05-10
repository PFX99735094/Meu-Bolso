import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useDespesas() {
  const { user } = useAuth()
  const [despesas, setDespesas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setDespesas([])
      setLoading(false)
      return
    }

    fetchDespesas()
  }, [user])

  const fetchDespesas = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('despesas')
        .select('*')
        .eq('user_id', user.id)
        .order('data', { ascending: false })

      if (error) throw error
      setDespesas(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addDespesa = async (despesa) => {
    const { data, error } = await supabase
      .from('despesas')
      .insert([{ ...despesa, user_id: user.id }])
      .select()

    if (error) throw error
    setDespesas([data[0], ...despesas])
    return data[0]
  }

  const updateDespesa = async (id, updates) => {
    const { data, error } = await supabase
      .from('despesas')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) throw error
    setDespesas(despesas.map(d => d.id === id ? data[0] : d))
    return data[0]
  }

  const deleteDespesa = async (id) => {
    const { error } = await supabase
      .from('despesas')
      .delete()
      .eq('id', id)

    if (error) throw error
    setDespesas(despesas.filter(d => d.id !== id))
  }

  return { despesas, loading, error, addDespesa, updateDespesa, deleteDespesa, refetch: fetchDespesas }
}