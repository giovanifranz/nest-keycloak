# Guia de Configuração do Keycloak para Better Auth

Este guia fornece instruções passo a passo para configurar o Keycloak com sua aplicação Better Auth.

## Pré-requisitos

- Docker Compose rodando (`docker compose up -d`)
- Keycloak acessível em http://localhost:8080
- Credenciais de admin: `admin` / `admin`

## Passo 1: Acessar o Console Admin

1. Abra seu navegador e acesse: http://localhost:8080
2. Clique em "Administration Console"
3. Faça login com:
   - Username: `admin`
   - Password: `admin`

## Passo 2: Criar o Realm

1. No canto superior esquerdo, clique no dropdown do realm (provavelmente mostrando "master")
2. Clique em "Create Realm"
3. Preencha:
   - **Realm name**: `auth-app`
   - **Enabled**: ON (marcado)
4. Clique em "Create"

## Passo 3: Criar o Cliente OAuth

### 3.1 Criar Cliente

1. No menu lateral esquerdo, clique em **Clients**
2. Clique no botão **Create client**
3. Na página "General Settings":
   - **Client type**: `OpenID Connect`
   - **Client ID**: `better-auth-client`
   - Clique em **Next**

### 3.2 Configurar Capability

Na página "Capability config":
- **Client authentication**: `ON` (ative este toggle)
- **Authorization**: `OFF`
- **Authentication flow**:
  - ✅ **Standard flow**: ENABLED
  - ✅ **Direct access grants**: ENABLED (opcional, mas recomendado para testes)
  - ❌ **Implicit flow**: DISABLED
  - ❌ **Service accounts roles**: DISABLED
  - ❌ **OAuth 2.0 Device Authorization Grant**: DISABLED
- Clique em **Next**

### 3.3 Configurar Login Settings

Na página "Login settings":
- **Root URL**: `http://localhost:5173`
- **Home URL**: `http://localhost:5173`
- **Valid redirect URIs**:
  ```
  http://localhost:5000/api/auth/oauth2/callback/keycloak
  http://localhost:5173/*
  ```
  (Adicione cada uma separadamente clicando no botão "+")

- **Valid post logout redirect URIs**:
  ```
  http://localhost:5173/*
  ```

- **Web origins**:
  ```
  http://localhost:5173
  http://localhost:5000
  ```
  (Adicione cada uma separadamente)

- Clique em **Save**

## Passo 4: Configurar Client Secret

1. Ainda na página do cliente, vá para a aba **Credentials** (no topo)
2. Você verá o **Client secret** gerado automaticamente
3. **IMPORTANTE**: Copie este secret e verifique se corresponde ao do seu arquivo `.env`:
   ```
   KEYCLOAK_CLIENT_SECRET="seu-secret-aqui"
   ```
4. Se não corresponder, você tem duas opções:
   - **Opção A**: Atualizar o `.env` com o novo secret
   - **Opção B**: Clicar em "Regenerate" e definir um novo secret

## Passo 5: Configurar Client Scopes

1. Vá para a aba **Client scopes** (no topo da página do cliente)
2. Verifique que os seguintes scopes estão listados em "Assigned default client scopes":
   - ✅ `openid` (obrigatório)
   - ✅ `email`
   - ✅ `profile`
   - ✅ `roles`
   - ✅ `web-origins`

3. Se algum estiver faltando:
   - Clique em **Add client scope**
   - Selecione os scopes necessários da lista "Available client scopes"
   - Clique em **Add** → **Default**

## Passo 6: Criar Usuário de Teste

### 6.1 Criar Usuário

1. No menu lateral esquerdo, clique em **Users**
2. Clique em **Create new user**
3. Preencha:
   - **Username**: `testuser` (ou o que preferir)
   - **Email**: `test@example.com`
   - **Email verified**: `ON` (ative este toggle)
   - **First name**: `Test` (opcional)
   - **Last name**: `User` (opcional)
   - **Enabled**: `ON` (deve estar ativo por padrão)
4. Clique em **Create**

### 6.2 Definir Senha

1. Após criar o usuário, vá para a aba **Credentials**
2. Clique em **Set password**
3. Preencha:
   - **Password**: `password123` (ou senha de sua escolha)
   - **Password confirmation**: `password123`
   - **Temporary**: `OFF` (IMPORTANTE: desative para não precisar trocar senha no primeiro login)
4. Clique em **Save**
5. Confirme clicando em **Save password**

## Passo 7: Testar a Configuração

### 7.1 Verificar Discovery Endpoint

Abra em uma nova aba do navegador:
```
http://localhost:8080/realms/auth-app/.well-known/openid-configuration
```

Você deve ver um JSON com informações como:
- `"issuer": "http://localhost:8080/realms/auth-app"`
- `"authorization_endpoint"`: endpoint para autorização
- `"token_endpoint"`: endpoint para tokens

Se você vir este JSON, o realm está configurado corretamente!

### 7.2 Iniciar os Serviços

Em terminais separados:

**Terminal 1 - Docker (se não estiver rodando):**
```bash
docker compose up -d
```

**Terminal 2 - Backend:**
```bash
cd backend
pnpm run start:dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
pnpm run dev
```

### 7.3 Testar o Login

1. Abra http://localhost:5173 no navegador
2. Clique no botão "Login com Keycloak"
3. Você deve ser redirecionado para a página de login do Keycloak
4. Faça login com:
   - Username: `testuser`
   - Password: `password123`
5. Após o login, você deve ser redirecionado de volta para http://localhost:5173/dashboard
6. A página deve exibir suas informações de usuário

## Solução de Problemas

### Erro: "Invalid redirect_uri"

**Causa**: A URL de callback não está nas Valid Redirect URIs do cliente.

**Solução**:
1. Vá para Clients → better-auth-client → Settings
2. Verifique que `http://localhost:5000/api/auth/oauth2/callback/keycloak` está na lista de Valid redirect URIs
3. Certifique-se de não ter espaços extras ou barras finais

### Erro: "Client not found" ou "Invalid client credentials"

**Causa**: O Client ID ou Client Secret não correspondem.

**Solução**:
1. Verifique que o Client ID é exatamente `better-auth-client`
2. Vá para a aba Credentials do cliente e copie o secret correto
3. Atualize o arquivo `backend/.env` com o secret correto
4. Reinicie o backend

### Erro: CORS bloqueando requisições

**Causa**: Web Origins não configuradas corretamente.

**Solução**:
1. Vá para Clients → better-auth-client → Settings
2. Em "Web origins", adicione:
   - `http://localhost:5173`
   - `http://localhost:5000`
3. Salve as alterações

### Login funciona mas sessão não persiste

**Causa**: Cookies não estão sendo salvos.

**Solução**:
1. Verifique que o backend tem CORS com `credentials: true`
2. Abra DevTools → Application → Cookies
3. Verifique se há um cookie de sessão do Better Auth
4. Certifique-se de estar usando `http://localhost` (não `127.0.0.1`)

### Usuário não pode fazer login: "Invalid username or password"

**Causa**: Senha temporária ativa ou credenciais incorretas.

**Solução**:
1. Vá para Users → seu usuário → Credentials
2. Clique em "Reset password"
3. **IMPORTANTE**: Desative o toggle "Temporary"
4. Defina uma nova senha e salve

## Verificação Final

Após completar todos os passos, verifique:

- ✅ Realm `auth-app` existe
- ✅ Cliente `better-auth-client` configurado
- ✅ Client authentication está ON
- ✅ Valid Redirect URIs incluem o callback do backend
- ✅ Web Origins incluem frontend e backend
- ✅ Scopes `openid`, `email`, `profile` atribuídos
- ✅ Client Secret corresponde ao `.env`
- ✅ Usuário de teste criado com senha não-temporária
- ✅ Email do usuário está verificado
- ✅ Discovery endpoint retorna JSON

Se todos os itens acima estiverem corretos, sua integração deve funcionar!

## Próximos Passos

Após o login funcionar:

1. **Adicione mais usuários** através de Users → Create new user
2. **Configure roles e permissões** se necessário
3. **Personalize o tema** em Realm Settings → Themes
4. **Configure autenticação de dois fatores** em Authentication → Required Actions
5. **Monitore eventos** em Realm Settings → Events

## Recursos Adicionais

- [Documentação oficial do Keycloak](https://www.keycloak.org/documentation)
- [Better Auth Documentation](https://www.better-auth.com/docs)
- [OpenID Connect Specification](https://openid.net/connect/)
