-- Consulte supabase-disable-confirm.sql para o procedimento completo.
--
-- O comando abaixo confirma os e-mails de usuários cadastrados antes da
-- desativação da confirmação. Para novos cadastros, desative "Confirm email"
-- em Authentication > Sign In / Providers no painel do Supabase.

UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email_confirmed_at IS NULL;

SELECT id, email, email_confirmed_at
FROM auth.users
ORDER BY created_at DESC;
