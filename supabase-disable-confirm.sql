-- Script para desativar confirmação de email
-- Execute no SQL Editor do Supabase

-- Atualiza todos os usuários para email confirmado
UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;

-- Verifica usuários
SELECT id, email, email_confirmed_at FROM auth.users;