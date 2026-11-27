# Banco de dados (Supabase)

O banco usa PostgreSQL, hospedado no Supabase. O site e o painel acessam os mesmos dados.
Quem pode ver ou alterar cada linha é decidido pelas políticas de **RLS** (Row Level Security).

## Estrutura

| Migration | Tabelas |
|---|---|
| `..._auth_and_profiles.sql` | `admins`, `profiles` + função `is_admin()` e trigger que cria o perfil no cadastro |
| `..._catalog.sql` | `categories`, `products`, `product_costs`, `product_variants` |
| `..._orders.sql` | `orders`, `order_items`, `payments` |
| `..._content_and_membership.sql` | `events`, `board_members`, `trophies`, `partners`, `membership_plans`, `memberships` |
| `..._sales_reports.sql` | views `sales_by_day`, `top_products`, `sales_by_category` (painel) |
| `..._dashboard_writes.sql` | `stock_movements` + função `set_customer_status()` |
| `..._events_tickets.sql` | `ticket_types`, `ticket_lots`, `tickets` + funções `check_in_ticket()` e `revert_check_in()` |

`seed.sql` preenche o banco com os mesmos dados de demonstração do site.

## Regras de acesso (resumo)

| Quem | Pode |
|---|---|
| Visitante (`anon`) | ler produtos publicados, variações, eventos publicados, diretoria, troféus, parceiros e planos |
| Cliente logado | o mesmo + ler o próprio perfil, pedidos e assinatura; editar nome, telefone e curso |
| Equipe (`admins`) | depende do perfil: `super`, `diretoria`, `financeiro`, `comercial`, `estoque`, `eventos`, `checkin` |
| Edge Functions (`service_role`) | criar pedidos, registrar pagamentos, ativar assinaturas |

Nenhuma política permite `insert` em `orders` pelo navegador. O pedido só nasce na Edge Function
de checkout, que recalcula preço e estoque no servidor.

## Passo a passo

### 1. Criar o projeto

1. Acesse [supabase.com](https://supabase.com) → **New project**.
2. Nome `famerv`, região **South America (São Paulo)**, senha do banco forte (guarde num gerenciador).

### 2. Criar as tabelas

**Opção A — pelo navegador (mais simples):**
abra **SQL Editor → New query**, cole cada arquivo de `migrations/` **na ordem do nome** e clique em **Run**.
Por último, rode `seed.sql`.

**Opção B — pela CLI (recomendado para o grupo):**

```bash
npm i -g supabase
supabase login
supabase link --project-ref SEU_PROJECT_REF   # está na URL do painel do projeto
supabase db push                              # aplica as migrations
psql "$(supabase db url)" -f supabase/seed.sql # ou cole o seed no SQL Editor
```

Com a CLI, toda mudança no banco vira um novo arquivo em `migrations/`
(`supabase migration new nome_da_mudanca`) e entra no Git. Assim os três integrantes ficam com o mesmo banco.

### 3. Conferir

Em **Table Editor** devem aparecer 11 produtos e 66 variações. Em **Authentication → Policies**,
todas as tabelas devem estar com RLS ligado.

### 4. Ligar o site

Em **Project Settings → API** copie:

- **Project URL** → `SUPABASE_URL`
- **anon public key** → `SUPABASE_ANON_KEY`

Copie `website/assets/js/config.local.example.js` para `config.local.js` (mesma pasta) e cole os dois valores.
O `config.local.js` está no `.gitignore`: cada integrante usa as chaves do próprio projeto de teste,
e o projeto oficial da atlética tem as suas. A chave `anon` só faz o que o RLS permite.

O painel usa o mesmo par de chaves: copie `dashboard/js/config.local.example.js` para `dashboard/js/config.local.js`.
Só entra no painel quem estiver na tabela `admins` (passo 6).

> Nunca coloque a **service_role key** no site ou no painel. Ela ignora o RLS e fica só nas Edge Functions.

### 5. Configurar o login

Em **Authentication → URL Configuration**, coloque a URL do site em **Site URL**
(ex.: `http://localhost:3000` enquanto desenvolve) e em **Redirect URLs**.
Isso é necessário para o e-mail de recuperação de senha voltar para o site.

### 6. Criar o primeiro administrador

1. Cadastre-se pelo site (ou em **Authentication → Users → Add user**).
2. No SQL Editor:

```sql
insert into public.admins (user_id, name, role)
select id, 'Seu Nome', 'super'
from auth.users
where email = 'seu@email.com';
```

Os outros membros da equipe são adicionados do mesmo jeito, cada um com o seu perfil.
