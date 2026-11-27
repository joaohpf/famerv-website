-- Dados iniciais (espelham website/data/mock-data.js). Valores ILUSTRATIVOS: a atlética substitui pelos oficiais.

insert into public.categories (id, name, sort) values
  ('cat-camisetas', 'Camisetas', 0),
  ('cat-uniformes', 'Uniformes', 1),
  ('cat-regatas', 'Regatas', 2),
  ('cat-moletons', 'Moletons', 3),
  ('cat-bones', 'Bonés', 4),
  ('cat-ingressos', 'Ingressos', 5),
  ('cat-acessorios', 'Acessórios', 6);

insert into public.products (id, sku, name, category_id, art, print, number, price_cents, colors, sizes, status, featured, special) values
  ('arara-voo', 'FMV-TEE-ARARA', 'Camiseta Arara Voo', 'cat-camisetas', 'tee', 'arara', null, 8990, array['azul', 'branca', 'amarela']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', true, true),
  ('cani-tee', 'FMV-TEE-CANI', 'Camiseta Canindé', 'cat-camisetas', 'tee', 'caninde', null, 8490, array['marinho', 'amarela']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', false, false),
  ('cia-tee', 'FMV-TEE-CIA', 'Camiseta Cianose', 'cat-camisetas', 'tee', 'cianose', null, 8490, array['azul', 'branca']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', false, false),
  ('jogo', 'FMV-UNI-JOGO', 'Uniforme de Jogo', 'cat-uniformes', 'tee', 'num', 26, 11990, array['azul', 'amarela']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', false, false),
  ('regata', 'FMV-REG-TREINO', 'Regata Treino', 'cat-regatas', 'tank', 'store', null, 6990, array['amarela', 'azul', 'branca']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', false, false),
  ('moletom', 'FMV-MOL-MED', 'Moletom Medicina', 'cat-moletons', 'hoodie', 'store', null, 18990, array['marinho', 'azul']::text[], array['P', 'M', 'G', 'GG']::text[], 'publicado', false, true),
  ('bone', 'FMV-BON-ARARA', 'Boné Arara', 'cat-bones', 'cap', null, null, 7990, array['marinho', 'azul', 'amarela']::text[], array['Único']::text[], 'publicado', false, false),
  ('ingresso-festa', 'FMV-ING-FESTA', 'Ingresso Festa FAMERV', 'cat-ingressos', 'ticket', null, null, 6000, array['amarela']::text[], array['1º lote']::text[], 'publicado', false, false),
  ('tirante', 'FMV-ACE-TIRANTE', 'Tirante FAMERV', 'cat-acessorios', 'lanyard', null, null, 2500, array['azul', 'amarela']::text[], array['Único']::text[], 'publicado', false, false),
  ('copo', 'FMV-ACE-COPO', 'Copo Bateria', 'cat-acessorios', 'cup', null, null, 3990, array['azul', 'branca']::text[], array['Único']::text[], 'publicado', false, false),
  ('bandeira', 'FMV-ACE-BAND', 'Bandeira Canindé', 'cat-acessorios', 'flag', null, null, 5990, array['amarela', 'azul']::text[], array['Único']::text[], 'publicado', false, false);

-- Uma variação por cor x tamanho, com estoque inicial de demonstração.
insert into public.product_variants (product_id, color, size, sku, on_hand)
select p.id, c.color, s.size, p.sku || '-' || upper(left(c.color, 2)) || '-' || regexp_replace(upper(s.size), '[^A-Z0-9]', '', 'g'), 20
from public.products p
cross join lateral unnest(p.colors) as c(color)
cross join lateral unnest(p.sizes) as s(size);

insert into public.events (id, title, description, url, status, starts_at) values
  ('jogos', 'Jogos universitários', 'Delegação FAMERV em quadra, Canindé na arquibancada.', 'https://www.instagram.com/aaafamerv/', 'publicado', null),
  ('ensaio-cianose', 'Ensaio aberto Cianose', 'Surdo, caixa, repique e tamborim. Chegue cedo.', 'https://www.instagram.com/bateriacianose/', 'publicado', null),
  ('festa', 'Festa FAMERV', 'Line-up, local e ingressos divulgados pela atlética.', 'https://www.instagram.com/aaafamerv/', 'publicado', null),
  ('drop-store', 'Drop da Store', 'Nova coleção azul e amarela.', 'https://www.instagram.com/famervstore/', 'publicado', null);

insert into public.board_members (id, role, name, photo_url, crown, sort) values
  ('pres', 'Presidente', 'Maria Campos', null, true, 0),
  ('vice', 'Vice-presidente', 'João Filipi', null, false, 1),
  ('tes', 'Tesoureiro', 'Caio Schmidt', null, false, 2),
  ('sec', 'Secretaria', null, null, false, 3),
  ('esp', 'Diretoria de Esportes', null, null, false, 4),
  ('evt', 'Diretoria de Eventos', null, null, false, 5),
  ('mkt', 'Marketing', null, null, false, 6),
  ('store', 'FAMERV Store', null, null, false, 7),
  ('bat', 'Bateria Cianose', null, null, false, 8),
  ('tor', 'Torcida Canindé', null, null, false, 9);

insert into public.trophies (id, title, sport, year, sort) values
  ('t1', null, null, null, 0),
  ('t2', null, null, null, 1),
  ('t3', null, null, null, 2),
  ('t4', null, null, null, 3),
  ('t5', null, null, null, 4);

insert into public.partners (id, name, category, discount, rule, sort) values
  ('p1', null, 'Academias', null, null, 0),
  ('p2', null, 'Alimentação', null, null, 1),
  ('p3', null, 'Alimentação', null, null, 2),
  ('p4', null, 'Saúde e farmácia', null, null, 3),
  ('p5', null, 'Livraria e jaleco', null, null, 4),
  ('p6', null, 'Bares e eventos', null, null, 5),
  ('p7', null, 'Beleza', null, null, 6),
  ('p8', null, 'Transporte', null, null, 7);

insert into public.membership_plans (id, name, interval, price_cents, monthly_cents, store_discount, perks, featured, sort) values
  ('mensal', 'Mensal', 'month', 1990, 1990, 10, array['Carteirinha digital', 'Descontos nos parceiros', '10% na FAMERV Store', 'Preço de sócio nos ingressos']::text[], false, 0),
  ('semestral', 'Semestral', 'semester', 9990, 1665, 15, array['Tudo do Mensal', '15% na FAMERV Store', 'Pré-venda de ingressos', 'Tirante oficial de sócio']::text[], true, 1),
  ('anual', 'Anual', 'year', 17990, 1499, 20, array['Tudo do Semestral', '20% na FAMERV Store', 'Camiseta exclusiva de sócio', 'Acesso antecipado aos drops']::text[], false, 2);
