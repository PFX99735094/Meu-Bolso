-- Criar tabela de tenants
CREATE TABLE IF NOT EXISTS tenants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Criar tabela de usuários
CREATE TABLE IF NOT EXISTS users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Para uma aplicação real, use hash para armazenar senhas
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Adicionar RLS (Row Level Security) para a tabela de usuários
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Política para permitir que os usuários acessem apenas suas informações
CREATE POLICY "Users can select their own data."
ON users
FOR SELECT
USING (auth.uid() = id AND tenant_id = (SELECT id FROM tenants WHERE name = auth.jwt()::json->>'tenant_name'));

-- Política para permitir que os usuários insiram seus próprios dados
CREATE POLICY "Users can insert their own data."
ON users
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL AND tenant_id = (SELECT id FROM tenants WHERE name = auth.jwt()::json->>'tenant_name'));

-- Criar tabela de posts (exemplo)
CREATE TABLE IF NOT EXISTS posts (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);