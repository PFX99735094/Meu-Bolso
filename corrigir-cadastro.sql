-- ============================================
-- SCRIPT PARA CORRIGIR PROBLEMAS DE CADASTRO NO SUPABASE
-- Execute este código no SQL Editor do Supabase
-- ============================================

-- 1. CRIAR PERFIS PARA USUÁRIOS EXISTENTES QUE NÃO TÊM PERFIL
-- ============================================
insert into public.perfis (user_id, nome, telefone)
select u.id, '', ''
from auth.users u
left join public.perfis p on p.user_id = u.id
where p.user_id is null;

-- Verificar usuários sem perfil
select 'Usuários sem perfil corrigidos:' as info, count(*) as total
from auth.users u
left join public.perfis p on p.user_id = u.id
where p.user_id is null;

-- 2. CRIAR FUNÇÃO E TRIGGER PARA CRIAÇÃO AUTOMÁTICA DE PERFIL
-- ============================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (user_id, nome, telefone)
  values (new.id, '', '');
  return new;
end;
$$;

-- Remover trigger antigo se existir
drop trigger if exists on_auth_user_created on auth.users;

-- Criar trigger
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. CORRIGIR POLÍTICAS RLS DA TABELA PERFIS
-- ============================================
-- Remover política antiga
drop policy if exists "Usuários veem próprios perfis" on public.perfis;

-- Criar políticas explícitas para cada operação
create policy "Usuários veem próprios perfis" on public.perfis
  for select using (auth.uid() = user_id);

create policy "Usuários podem inserir próprio perfil" on public.perfis
  for insert with check (auth.uid() = user_id);

create policy "Usuários podem atualizar próprio perfil" on public.perfis
  for update using (auth.uid() = user_id);

create policy "Usuários podem deletar próprio perfil" on public.perfis
  for delete using (auth.uid() = user_id);

-- 4. VERIFICAR SE CONFIRMAÇÃO DE E-MAIL ESTÁ DESATIVADA
-- ============================================
-- IMPORTANTE: No painel do Supabase, vá em:
-- Authentication > Sign In / Providers > Email
-- Desative "Confirm email" (Enable email confirmations = OFF)
--
-- Ou execute este comando para confirmar e-mails de usuários existentes:
-- UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;

-- 5. VERIFICAÇÃO FINAL
-- ============================================
select 'Verificação das tabelas:' as step;

select 'perfis' as tabela, count(*) as total_registros from public.perfis
union all
select 'auth.users' as tabela, count(*) as total_registros from auth.users;

-- Mostrar usuários e seus perfis
select
  u.id,
  u.email,
  u.email_confirmed_at,
  u.created_at as user_created,
  p.id as perfil_id,
  p.nome,
  p.created_at as perfil_created
from auth.users u
left join public.perfis p on p.user_id = u.id
order by u.created_at desc;