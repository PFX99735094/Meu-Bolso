import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    setUser(data.user)
    setLoading(false)
    return data
  }

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) throw error

    // Se há sessão imediata (confirmação de e-mail desativada), usuário já está logado
    if (data.session) {
      setUser(data.user)
      setLoading(false)
      return data
    }

    // Se não há sessão, pode ser que a confirmação de e-mail esteja ativa
    // Tentamos fazer login para verificar
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      // Se o erro for de e-mail não confirmado, lançamos erro específico
      if (signInError.message.toLowerCase().includes('email not confirmed') ||
          signInError.message.toLowerCase().includes('email_confirmation')) {
        throw new Error('EMAIL_CONFIRMATION_REQUIRED')
      }
      throw signInError
    }

    // Login bem-sucedido
    setUser(signInData.user)
    setLoading(false)
    return signInData
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
