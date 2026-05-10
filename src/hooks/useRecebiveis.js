import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useRecebiveis() {
  const { user } = useAuth()
  const [recebiveis, setRecebiveis] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setRecebiveis([])
      setLoading(false)
      return
    }

    fetchRecebiveis()
  }, [user])

  const fetchRecebiveis = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('recebiveis')
        .select('*')
        .eq('user_id', user.id)
        .order('data', { ascending: false })

      if (error) throw error
      setRecebiveis(data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addRecebivel = async (recebivel) => {
    const { data, error } = await supabase
      .from('recebiveis')
      .insert([{ ...recebivel, user_id: user.id }])
      .select()

    if (error) throw error
    setRecebiveis([data[0], ...recebiveis])
    return data[0]
  }

  const updateRecebivel = async (id, updates) => {
    const { data, error } = await supabase
      .from('recebiveis')
      .update(updates)
      .eq('id', id)
      .select()

    if (error) throw error
    setRecebiveis(recebiveis.map(r => r.id === id ? data[0] : r))
    return data[0]
  }

  const deleteRecebivel = async (id) => {
    const { error } = await supabase
      .from('recebiveis')
      .delete()
      .eq('id', id)

    if (error) throw error
    setRecebiveis(recebiveis.filter(r => r.id !== id))
  }

  return { recebiveis, loading, error, addRecebivel, updateRecebivel, deleteRecebivel, refetch: fetchRecebiveis }
}