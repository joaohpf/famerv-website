# FAMERV — Website e Painel Administrativo

Monorepo da Atlética Medicina FAMERV (UniRV).

| Pasta        | O que é                                              |
|--------------|------------------------------------------------------|
| `website/`   | Site público: atlética, Canindé, Cianose e FAMERV Store |
| `dashboard/` | Painel administrativo (vendas, estoque, eventos)     |
| `supabase/`  | Banco de dados: migrations, políticas de acesso e seed |

## Arquitetura

```
website ──┐
          ├──> Supabase (Postgres + Auth + Edge Functions) <── webhook do pagamento
dashboard ┘
```

O site e o painel não conversam entre si: os dois leem e escrevem no mesmo banco.

## Rodando localmente

Os dois frontends são HTML/CSS/JS puro. Sirva a pasta com qualquer servidor estático:

```bash
npx serve website     # http://localhost:3000
npx serve dashboard
```

Sem `SUPABASE_URL` em `website/assets/js/config.js`, o site roda em modo demonstração
com `website/data/mock-data.js`.

## Banco de dados

Passo a passo em [`supabase/README.md`](supabase/README.md).

## Roadmap

- [x] Fase 1 — site e painel com dados de demonstração
- [x] Fase 2 — schema do banco no Supabase
- [x] Fase 3 — site lendo catálogo, eventos e conta do sócio do Supabase
- [ ] Fase 4 — painel autenticado lendo e escrevendo no Supabase
- [ ] Fase 5 — checkout e pagamento (Mercado Pago) via Edge Functions + webhook
- [ ] Fase 6 — deploy
