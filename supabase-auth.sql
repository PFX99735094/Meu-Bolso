-- Confirma todos os emails pendentes
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;

-- Verificar usuários
select id, email, email_confirmed_at from auth.users limit 10;