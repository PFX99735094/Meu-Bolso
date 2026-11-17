import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useDespesas() {
  const { user } = useAuth()
  const userId = user?.id
  const [despesas, setDespesas] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDespesas = useCallback(async () => {
    if (!userId) {
      setDespesas([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('despesas')
        .select('*')
        .eq('user_id', userId)
        .order('data', { ascending: false })

      if (fetchError) throw fetchError
      setDespesas(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchDespesas()
  }, [fetchDespesas])

  const addDespesa = async (despesa) => {
    if (!userId) throw new Error('Usuário não autenticado.')

    const { data, error: insertError } = await supabase
      .from('despesas')
      .insert([{ ...despesa, user_id: userId }])
      .select()
      .single()

    if (insertError) throw insertError
    setDespesas(current => [data, ...current])
    return data
  }

  const updateDespesa = async (id, updates) => {
    const { data, error: updateError } = await supabase
      .from('despesas')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (updateError) throw updateError
    setDespesas(current => current.map(despesa => despesa.id === id ? data : despesa))
    return data
  }

  const deleteDespesa = async (id) => {
    const { error: deleteError } = await supabase
      .from('despesas')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (deleteError) throw deleteError
    setDespesas(current => current.filter(despesa => despesa.id !== id))
  }

  return { despesas, loading, error, addDespesa, updateDespesa, deleteDespesa, refetch: fetchDespesas }
}
