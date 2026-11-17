import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useRecebiveis() {
  const { user } = useAuth()
  const userId = user?.id
  const [recebiveis, setRecebiveis] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRecebiveis = useCallback(async () => {
    if (!userId) {
      setRecebiveis([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('recebiveis')
        .select('*')
        .eq('user_id', userId)
        .order('data', { ascending: false })

      if (fetchError) throw fetchError
      setRecebiveis(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchRecebiveis()
  }, [fetchRecebiveis])

  const addRecebivel = async (recebivel) => {
    if (!userId) throw new Error('Usuário não autenticado.')

    const { data, error: insertError } = await supabase
      .from('recebiveis')
      .insert([{ ...recebivel, user_id: userId }])
      .select()
      .single()

    if (insertError) throw insertError
    setRecebiveis(current => [data, ...current])
    return data
  }

  const updateRecebivel = async (id, updates) => {
    const { data, error: updateError } = await supabase
      .from('recebiveis')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (updateError) throw updateError
    setRecebiveis(current => current.map(recebivel => recebivel.id === id ? data : recebivel))
    return data
  }

  const deleteRecebivel = async (id) => {
    const { error: deleteError } = await supabase
      .from('recebiveis')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (deleteError) throw deleteError
    setRecebiveis(current => current.filter(recebivel => recebivel.id !== id))
  }

  return { recebiveis, loading, error, addRecebivel, updateRecebivel, deleteRecebivel, refetch: fetchRecebiveis }
}
