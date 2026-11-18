-- Migração para criar trigger de criação automática de perfil
-- Execute este código no SQL Editor do Supabase

-- ============================================
-- FUNÇÃO PARA CRIAR PERFIL AUTOMATICAMENTE
-- ============================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (user_id, nome, telefone)
  values (new.id, '', '');
  return new;
end;
$$;

-- ============================================
-- TRIGGER NO AUTH.USERS
-- ============================================
-- Remove trigger existente se houver
drop trigger if exists on_auth_user_created on auth.users;

-- Cria trigger para novos usuários
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- CORREÇÃO: Garantir que a política RLS permita INSERT
-- ============================================
-- A política "for all" já cobre INSERT, mas vamos ser explícitos
drop policy if exists "Usuários veem próprios perfis" on public.perfis;

create policy "Usuários veem próprios perfis" on public.perfis
  for select using (auth.uid() = user_id);

create policy "Usuários podem inserir próprio perfil" on public.perfis
  for insert with check (auth.uid() = user_id);

create policy "Usuários podem atualizar próprio perfil" on public.perfis
  for update using (auth.uid() = user_id);

create policy "Usuários podem deletar próprio perfil" on public.perfis
  for delete using (auth.uid() = user_id);

-- ============================================
-- VERIFICAÇÃO
-- ============================================
select 'Trigger criado com sucesso' as status;