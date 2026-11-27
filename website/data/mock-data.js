/*
 * DADOS DE DEMONSTRAÇÃO (modo "mock").
 * Usados enquanto o backend não existe. O formato é exatamente o que a API deverá
 * devolver em GET /api/products e GET /api/events (veja docs/API.md).
 * Preços em centavos (BRL). Nomes, preços e estoque são ILUSTRATIVOS.
 */
window.FAMERV_MOCK = {
  products: [
    { id: 'arara-voo', sku: 'FMV-TEE-ARARA', name: 'Camiseta Arara Voo', category: 'Camisetas', type: 'tee', print: 'arara', price_cents: 8990, colors: ['azul', 'branca', 'amarela'], sizes: ['P', 'M', 'G', 'GG'], special: true, featured: true, active: true },
    { id: 'cani-tee', sku: 'FMV-TEE-CANI', name: 'Camiseta Canindé', category: 'Camisetas', type: 'tee', print: 'caninde', price_cents: 8490, colors: ['marinho', 'amarela'], sizes: ['P', 'M', 'G', 'GG'], active: true },
    { id: 'cia-tee', sku: 'FMV-TEE-CIA', name: 'Camiseta Cianose', category: 'Camisetas', type: 'tee', print: 'cianose', price_cents: 8490, colors: ['azul', 'branca'], sizes: ['P', 'M', 'G', 'GG'], active: true },
    { id: 'jogo', sku: 'FMV-UNI-JOGO', name: 'Uniforme de Jogo', category: 'Uniformes', type: 'tee', print: 'num', number: 26, price_cents: 11990, colors: ['azul', 'amarela'], sizes: ['P', 'M', 'G', 'GG'], active: true },
    { id: 'regata', sku: 'FMV-REG-TREINO', name: 'Regata Treino', category: 'Regatas', type: 'tank', print: 'store', price_cents: 6990, colors: ['amarela', 'azul', 'branca'], sizes: ['P', 'M', 'G', 'GG'], active: true },
    { id: 'moletom', sku: 'FMV-MOL-MED', name: 'Moletom Medicina', category: 'Moletons', type: 'hoodie', print: 'store', price_cents: 18990, colors: ['marinho', 'azul'], sizes: ['P', 'M', 'G', 'GG'], special: true, active: true },
    { id: 'bone', sku: 'FMV-BON-ARARA', name: 'Boné Arara', category: 'Bonés', type: 'cap', price_cents: 7990, colors: ['marinho', 'azul', 'amarela'], sizes: ['Único'], active: true },
    { id: 'ingresso-festa', sku: 'FMV-ING-FESTA', name: 'Ingresso Festa FAMERV', category: 'Ingressos', type: 'ticket', price_cents: 6000, colors: ['amarela'], sizes: ['1º lote'], active: true },
    { id: 'tirante', sku: 'FMV-ACE-TIRANTE', name: 'Tirante FAMERV', category: 'Acessórios', type: 'lanyard', price_cents: 2500, colors: ['azul', 'amarela'], sizes: ['Único'], active: true },
    { id: 'copo', sku: 'FMV-ACE-COPO', name: 'Copo Bateria', category: 'Acessórios', type: 'cup', price_cents: 3990, colors: ['azul', 'branca'], sizes: ['Único'], active: true },
    { id: 'bandeira', sku: 'FMV-ACE-BAND', name: 'Bandeira Canindé', category: 'Acessórios', type: 'flag', price_cents: 5990, colors: ['amarela', 'azul'], sizes: ['Único'], active: true }
  ],
  /* Sócio FAMERV: planos e parceiros DEMONSTRATIVOS. A atlética define valores, benefícios e parceiros oficiais.
     interval: 'month' | 'semester' | 'year'; price_cents = valor cobrado por ciclo. */
  plans: [
    { id: 'mensal', name: 'Mensal', interval: 'month', price_cents: 1990, monthly_cents: 1990, store_discount: 10, perks: ['Carteirinha digital', 'Descontos nos parceiros', '10% na FAMERV Store', 'Preço de sócio nos ingressos'] },
    { id: 'semestral', name: 'Semestral', interval: 'semester', price_cents: 9990, monthly_cents: 1665, store_discount: 15, featured: true, perks: ['Tudo do Mensal', '15% na FAMERV Store', 'Pré-venda de ingressos', 'Tirante oficial de sócio'] },
    { id: 'anual', name: 'Anual', interval: 'year', price_cents: 17990, monthly_cents: 1499, store_discount: 20, perks: ['Tudo do Semestral', '20% na FAMERV Store', 'Camiseta exclusiva de sócio', 'Acesso antecipado aos drops'] }
  ],
  /* Parceiros: espaços reservados por categoria. Preencha { name, category, discount, rule, city, url } com os acordos oficiais. */
  partners: [
    { id: 'p1', name: null, category: 'Academias', discount: null, rule: null },
    { id: 'p2', name: null, category: 'Alimentação', discount: null, rule: null },
    { id: 'p3', name: null, category: 'Alimentação', discount: null, rule: null },
    { id: 'p4', name: null, category: 'Saúde e farmácia', discount: null, rule: null },
    { id: 'p5', name: null, category: 'Livraria e jaleco', discount: null, rule: null },
    { id: 'p6', name: null, category: 'Bares e eventos', discount: null, rule: null },
    { id: 'p7', name: null, category: 'Beleza', discount: null, rule: null },
    { id: 'p8', name: null, category: 'Transporte', discount: null, rule: null }
  ],

  /* Diretoria: nomes de EXEMPLO. Troque pelos membros oficiais e coloque a foto em img/diretoria/ (photo: 'img/diretoria/arquivo.webp').
     crown: true mostra a coroa (presidência). */
  board: [
    { id: 'pres', role: 'Presidente', name: 'Maria Campos', photo: null, crown: true },
    { id: 'vice', role: 'Vice-presidente', name: 'João Filipi', photo: null },
    { id: 'tes', role: 'Tesoureiro', name: 'Caio Schmidt', photo: null },
    { id: 'sec', role: 'Secretaria', name: null, photo: null },
    { id: 'esp', role: 'Diretoria de Esportes', name: null, photo: null },
    { id: 'evt', role: 'Diretoria de Eventos', name: null, photo: null },
    { id: 'mkt', role: 'Marketing', name: null, photo: null },
    { id: 'store', role: 'FAMERV Store', name: null, photo: null },
    { id: 'bat', role: 'Bateria Cianose', name: null, photo: null },
    { id: 'tor', role: 'Torcida Canindé', name: null, photo: null }
  ],

  /* Sala de troféus: espaços reservados. Preencha com as conquistas oficiais: { id, title, sport, year } */
  trophies: [
    { id: 't1', title: null, sport: null, year: null },
    { id: 't2', title: null, sport: null, year: null },
    { id: 't3', title: null, sport: null, year: null },
    { id: 't4', title: null, sport: null, year: null },
    { id: 't5', title: null, sport: null, year: null }
  ],  events: [
    { id: 'jogos', status: 'upcoming', date: null, title: 'Jogos universitários', description: 'Delegação FAMERV em quadra, Canindé na arquibancada.', url: 'https://www.instagram.com/aaafamerv/' },
    { id: 'ensaio-cianose', status: 'upcoming', date: null, title: 'Ensaio aberto Cianose', description: 'Surdo, caixa, repique e tamborim. Chegue cedo.', url: 'https://www.instagram.com/bateriacianose/' },
    { id: 'festa', status: 'upcoming', date: null, title: 'Festa FAMERV', description: 'Line-up, local e ingressos divulgados pela atlética.', url: 'https://www.instagram.com/aaafamerv/' },
    { id: 'drop-store', status: 'upcoming', date: null, title: 'Drop da Store', description: 'Nova coleção azul e amarela.', url: 'https://www.instagram.com/famervstore/' }
  ]
};
