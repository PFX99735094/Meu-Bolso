import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export function useUserProfile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setProfile(null)
      setLoading(false)
      return
    }

    fetchProfile()
  }, [user])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('perfis')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (error && error.code !== 'PGRST116') {
        throw error
      }
      
      setProfile(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (updates) => {
    try {
      if (profile) {
        const { data, error } = await supabase
          .from('perfis')
          .update(updates)
          .eq('user_id', user.id)
          .select()
          .single()

        if (error) throw error
        setProfile(data)
        return data
      } else {
        const { data, error } = await supabase
          .from('perfis')
          .insert([{ ...updates, user_id: user.id }])
          .select()
          .single()

        if (error) throw error
        setProfile(data)
        return data
      }
    } catch (err) {
      setError(err.message)
      throw err
    }
  }

  return { profile, loading, error, updateProfile, refetch: fetchProfile }
}