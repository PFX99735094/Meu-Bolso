-- Acesso imediato para novos usuários.
--
-- 1) No projeto hospedado, abra:
--    Authentication > Sign In / Providers > Email
-- 2) Desative a opção "Confirm email".
--    A configuração do projeto também está versionada em supabase/config.toml.
--
-- 3) Execute o comando abaixo uma vez para liberar os usuários que já foram
--    cadastrados antes da alteração.

UPDATE auth.users
SET email_confirmed_at = NOW()
WHERE email_confirmed_at IS NULL;

-- Verifica os usuários e a confirmação dos e-mails.
SELECT id, email, email_confirmed_at
FROM auth.users
ORDER BY created_at DESC;
