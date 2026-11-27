/*
 * Configuração do site FAMERV.
 *
 * API_BASE_URL
 *   ''  -> sem backend: o site usa data/mock-data.js (modo demonstração, sem pagamento).
 *   'http://localhost:3000' ou 'https://api.seudominio.com.br' -> usa o backend (modo real).
 *
 * Quando o backend existir, basta preencher API_BASE_URL. Nada mais na interface precisa mudar.
 */
window.FAMERV_CONFIG = {
  API_BASE_URL: '',
  REQUEST_TIMEOUT_MS: 10000,
  STORE_INSTAGRAM: 'https://www.instagram.com/famervstore/',
  CART_STORAGE_KEY: 'famerv-bag'
};
