/*
 * Configuração do site FAMERV.
 *
 * SUPABASE_URL e SUPABASE_ANON_KEY ficam em config.local.js (fora do Git), que sobrescreve
 * os valores abaixo. Modelo: config.local.example.js.
 *   vazios      -> modo demonstração: dados de data/mock-data.js, sem login real e sem pagamento.
 *   preenchidos -> modo real: dados e contas vêm do Supabase.
 *
 * A chave anon é pública por natureza: o que ela pode fazer é limitado pelo RLS do banco.
 * Nunca coloque a service_role key aqui.
 */
window.FAMERV_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  REQUEST_TIMEOUT_MS: 10000,
  STORE_INSTAGRAM: 'https://www.instagram.com/famervstore/',
  CART_STORAGE_KEY: 'famerv-bag'
};
