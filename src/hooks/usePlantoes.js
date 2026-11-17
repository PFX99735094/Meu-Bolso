import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function usePlantoes() {
  const { user } = useAuth()
  const userId = user?.id
  const [plantoes, setPlantoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchPlantoes = useCallback(async () => {
    if (!userId) {
      setPlantoes([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('plantoes')
        .select('*')
        .eq('user_id', userId)
        .order('data', { ascending: false })

      if (fetchError) throw fetchError
      setPlantoes(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchPlantoes()
  }, [fetchPlantoes])

  const addPlantao = async (plantao) => {
    if (!userId) throw new Error('Usuário não autenticado.')

    const { data, error: insertError } = await supabase
      .from('plantoes')
      .insert([{ ...plantao, user_id: userId }])
      .select()
      .single()

    if (insertError) throw insertError
    setPlantoes(current => [data, ...current])
    return data
  }

  const updatePlantao = async (id, updates) => {
    const { data, error: updateError } = await supabase
      .from('plantoes')
      .update(updates)
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single()

    if (updateError) throw updateError
    setPlantoes(current => current.map(plantao => plantao.id === id ? data : plantao))
    return data
  }

  const deletePlantao = async (id) => {
    const { error: deleteError } = await supabase
      .from('plantoes')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (deleteError) throw deleteError
    setPlantoes(current => current.filter(plantao => plantao.id !== id))
  }

  return { plantoes, loading, error, addPlantao, updatePlantao, deletePlantao, refetch: fetchPlantoes }
}
