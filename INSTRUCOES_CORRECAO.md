# Instruções para Corrigir Problemas de Cadastro

## Problemas Identificados

1. **Perfil não criado automaticamente** - Ao cadastrar, o usuário é criado no `auth.users` mas não na tabela `perfis`
2. **Políticas RLS incompletas** - A política `FOR ALL` pode não cobrir INSERT corretamente
3. **Confirmação de e-mail ativa** - No painel do Supabase, "Confirm email" pode estar ativado

---

## Passo a Passo para Correção

### 1. Execute o SQL no Supabase

Acesse o **SQL Editor** do Supabase e execute o arquivo `corrigir-cadastro.sql` (que está na raiz do projeto).

Ou copie e cole este comando:

```sql
-- 1. Criar perfis para usuários existentes sem perfil
insert into public.perfis (user_id, nome, telefone)
select u.id, '', ''
from auth.users u
left join public.perfis p on p.user_id = u.id
where p.user_id is null;

-- 2. Criar função e trigger para criação automática
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.perfis (user_id, nome, telefone)
  values (new.id, '', '');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Corrigir políticas RLS
drop policy if exists "Usuários veem próprios perfis" on public.perfis;
create policy "Usuários veem próprios perfis" on public.perfis for select using (auth.uid() = user_id);
create policy "Usuários podem inserir próprio perfil" on public.perfis for insert with check (auth.uid() = user_id);
create policy "Usuários podem atualizar próprio perfil" on public.perfis for update using (auth.uid() = user_id);
create policy "Usuários podem deletar próprio perfil" on public.perfis for delete using (auth.uid() = user_id);
```

### 2. Desative Confirmação de E-mail no Painel do Supabase

**IMPORTANTE:** O arquivo `supabase/config.toml` tem `enable_confirmations = false`, mas isso só funciona com Supabase CLI local.

No painel hospedado do Supabase:
1. Acesse **Authentication** > **Sign In / Providers** > **Email**
2. **Desative** a opção **"Confirm email"** (Enable email confirmations = OFF)
3. Salve as alterações

### 3. Confirme E-mails de Usuários Existentes (Opcional)

Se já existem usuários cadastrados com e-mail não confirmado, execute:

```sql
UPDATE auth.users SET email_confirmed_at = NOW() WHERE email_confirmed_at IS NULL;
```

### 4. Teste o Cadastro

1. Reinicie o servidor de desenvolvimento: `npm run dev`
2. Acesse a página de cadastro
3. Crie uma nova conta
4. Verifique se:
   - O usuário aparece em **Authentication > Users**
   - O perfil aparece na tabela **perfis** (Table Editor > perfis)
   - O usuário consegue fazer login imediatamente

---

## O que foi Corrigido no Código

### `src/context/AuthContext.jsx`
- Simplificado o fluxo de `signUp` para não tentar login duplicado desnecessário
- Melhor tratamento de erros de confirmação de e-mail

### `src/hooks/useUserProfile.js`
- Alterado `.single()` para `.maybeSingle()` para não falhar se perfil não existir
- Adicionado fallback: se perfil não existe, cria automaticamente (proteção extra caso trigger falhe)

### `src/pages/Auth.jsx`
- Adicionado tratamento para erro de "duplicate key" (e-mail já cadastrado)

---

## Verificação Pós-Correção

Execute esta query no SQL Editor para confirmar:

```sql
select
  u.id,
  u.email,
  u.email_confirmed_at,
  p.id as perfil_id,
  p.nome
from auth.users u
left join public.perfis p on p.user_id = u.id
order by u.created_at desc;
```

Todos os usuários devem ter `perfil_id` preenchido e `email_confirmed_at` não nulo.

---

## Se Ainda Houver Problemas

1. **Verifique os logs do navegador** (F12 > Console) durante o cadastro
2. **Verifique os logs do Supabase** em Logs > Auth
3. **Teste com e-mail novo** (não usado antes)
4. Confirme que o arquivo `.env` tem as credenciais corretas do Supabase