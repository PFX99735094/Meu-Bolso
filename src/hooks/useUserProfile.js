import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useUserProfile() {
  const { user } = useAuth()
  const userId = user?.id
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('perfis')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()

      if (fetchError) throw fetchError

      // Se não há perfil, criar um vazio (fallback caso trigger falhe)
      if (!data) {
        const { data: newProfile, error: insertError } = await supabase
          .from('perfis')
          .insert([{ user_id: userId, nome: '', telefone: '' }])
          .select()
          .single()

        if (insertError) throw insertError
        setProfile(newProfile)
      } else {
        setProfile(data)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchProfile()
  }, [fetchProfile])

  const updateProfile = async (updates) => {
    if (!userId) throw new Error('Usuário não autenticado.')

    try {
      setError(null)

      if (profile) {
        const { data, error: updateError } = await supabase
          .from('perfis')
          .update(updates)
          .eq('user_id', userId)
          .select()
          .single()

        if (updateError) throw updateError
        setProfile(data)
        return data
      }

      const { data, error: insertError } = await supabase
        .from('perfis')
        .insert([{ ...updates, user_id: userId }])
        .select()
        .single()

      if (insertError) throw insertError
      setProfile(data)
      return data
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return { profile, loading, error, updateProfile, refetch: fetchProfile }
}
