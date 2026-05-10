import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://qiwqjissvaainzsyurmz.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpd3FqaXNzdmFhaW56c3l1cm16Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNDA0NTAsImV4cCI6MjA5MzkxNjQ1MH0.HoIcGAyPEj-pTvS8ZqmySKxbvlmsS2ve0TL9WDeoYKQ'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)