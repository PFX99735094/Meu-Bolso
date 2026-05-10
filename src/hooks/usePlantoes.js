import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function usePlantoes() {
  const { user } = useAuth()
  const [plantoes, setPlantoes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setPlantoes([])
      setLoading(false)
      return
    }

    fetchPlantoes()
  }, [user])

  const fetchPlantoes = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('plantoes')
        .select('*')
        .eq('user_id', user.id)
        .order('data', { ascending: false })

      if (error) throw error
      setPlantoes(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addPlantao = async (plantao) => {
    const { data, error } = await supabase
      .from('plantoes')
      .insert([{ ...plantao, user_id: user.id }])
      .select()

    if (error) throw error
    setPlantoes([data[0], ...plantoes])
    return data[0]
  }

  const updatePlantao = async (id, updates) => {
    const { data, error } = await supabase
      .from('plantoes')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) throw error
    setPlantoes(plantoes.map(p => p.id === id ? data[0] : p))
    return data[0]
  }

  const deletePlantao = async (id) => {
    const { error } = await supabase
      .from('plantoes')
      .delete()
      .eq('id', id)

    if (error) throw error
    setPlantoes(plantoes.filter(p => p.id !== id))
  }

  return { plantoes, loading, error, addPlantao, updatePlantao, deletePlantao, refetch: fetchPlantoes }
}