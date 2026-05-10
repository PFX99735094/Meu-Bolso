import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  }

  const signUp = async (email, password) => {
    // Primeiro tenta criar o usuário
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) {
      // Se der erro de usuário já existir, não faz nada
      if (error.message.includes('already registered')) {
        throw error
      }
      // Se for outro erro, tenta confirmar manualmente
      console.log('Signup error:', error.message)
    }

    // Se criou o usuário com sucesso, tenta confirmar o email diretamente
    if (data?.user) {
      try {
        // Atualiza o usuário para confirmar o email
        const { error: updateError } = await supabase
          .from('auth.users')
          .update({ email_confirmed_at: new Date().toISOString() })
          .eq('id', data.user.id)

        if (updateError) {
          console.log('Could not auto-confirm email')
        }
      } catch (e) {
        console.log('Auto-confirm error:', e)
      }
    }

    // Retorna os dados do signup
    return data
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