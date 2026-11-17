import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

export const supabaseConfigError = !supabaseUrl
  ? 'Configure VITE_SUPABASE_URL no arquivo .env.'
  : !supabaseAnonKey
    ? 'Configure VITE_SUPABASE_ANON_KEY no arquivo .env.'
    : null

// Um cliente válido evita que um erro de configuração interrompa a renderização
// da aplicação. A tela de login apresenta a configuração ausente ao usuário.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'missing-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
)
