-- =====================================================================
-- HOTEL TATUYU · Manaus  |  Oracle
-- Arquivo 2 de 3: DADOS INICIAIS (copiados do site: quartos, hóspedes, equipe,
-- reservas, cardápio, financeiro, RH...)
-- Execute DEPOIS do 01_tabelas.sql. Horários convertidos para o fuso de Manaus.
-- ATENÇÃO: contas de demonstração (demo=1) e senhas de exemplo — troque/apague
-- em produção:  DELETE FROM usuarios WHERE demo = 1;
-- =====================================================================
SET DEFINE OFF;

-- ------------------------------------------------------------
-- Configurações do hotel
-- ------------------------------------------------------------
INSERT INTO configuracoes (id, nome, endereco, cidade, wifi, horario_checkin, horario_checkout, politica_cancelamento, desconto_pix, dominio_equipe, senha_equipe_hash) VALUES ('hotel', 'Tatuyu', 'Av. Coronel Teixeira, 1000 · Ponta Negra · Manaus (AM) (endereço de exemplo)', 'Manaus', 'Tatuyu_Hospedes', '14:00', '12:00', 'Cancelamento grátis até 48h antes do check-in. Depois disso, é cobrada 1 diária.', 5, 'tatuyu.com.br', '53c822a1fd791467d7c65607694992cb48ee5af66c7a249c47959f842ceb61a9');

-- ------------------------------------------------------------
-- Temporadas
-- ------------------------------------------------------------
INSERT INTO temporadas (chave, nome, inicio_mmdd, fim_mmdd) VALUES ('alta', 'Alta', '12-15', '02-28');
INSERT INTO temporadas (chave, nome, inicio_mmdd, fim_mmdd) VALUES ('media', 'Média', '07-01', '07-31');
INSERT INTO temporadas (chave, nome, inicio_mmdd, fim_mmdd) VALUES ('baixa', 'Baixa', NULL, NULL);

-- ------------------------------------------------------------
-- Atrações próximas
-- ------------------------------------------------------------
INSERT INTO atracoes (nome, categoria, distancia, pos_x, pos_y) VALUES ('Teatro Amazonas', 'Cultura', '20 min de carro', 20, 24);
INSERT INTO atracoes (nome, categoria, distancia, pos_x, pos_y) VALUES ('Praia da Ponta Negra (Rio Negro)', 'Natureza', '5 min a pé', 70, 22);
INSERT INTO atracoes (nome, categoria, distancia, pos_x, pos_y) VALUES ('Encontro das Águas', 'Natureza', '40 min de barco', 84, 70);
INSERT INTO atracoes (nome, categoria, distancia, pos_x, pos_y) VALUES ('Mercado Adolpho Lisboa', 'Gastronomia', '20 min de carro', 18, 72);
INSERT INTO atracoes (nome, categoria, distancia, pos_x, pos_y) VALUES ('MUSA · Museu da Amazônia', 'Natureza', '30 min de carro', 52, 80);

-- ------------------------------------------------------------
-- Setores (equipe)
-- ------------------------------------------------------------
INSERT INTO setores (codigo, nome, tipo) VALUES ('recepcao', 'Recepção', 'administrativo');
INSERT INTO setores (codigo, nome, tipo) VALUES ('governanca', 'Governança', 'operacional');
INSERT INTO setores (codigo, nome, tipo) VALUES ('manutencao', 'Manutenção', 'operacional');
INSERT INTO setores (codigo, nome, tipo) VALUES ('cozinha', 'Cozinha / A&B', 'operacional');
INSERT INTO setores (codigo, nome, tipo) VALUES ('concierge', 'Concierge / Mensageria', 'operacional');
INSERT INTO setores (codigo, nome, tipo) VALUES ('rh', 'RH', 'administrativo');
INSERT INTO setores (codigo, nome, tipo) VALUES ('financeiro', 'Financeiro', 'administrativo');
INSERT INTO setores (codigo, nome, tipo) VALUES ('gerente', 'Gerente', 'administrativo');
INSERT INTO setores (codigo, nome, tipo) VALUES ('admin_rede', 'Administrador da rede', 'administrativo');

-- ------------------------------------------------------------
-- Departamentos (RH)
-- ------------------------------------------------------------
INSERT INTO departamentos (codigo, nome) VALUES ('direcao', 'Direção & Executiva');
INSERT INTO departamentos (codigo, nome) VALUES ('adm', 'Administrativo & Financeiro');
INSERT INTO departamentos (codigo, nome) VALUES ('recepcao', 'Recepção & Reservas');
INSERT INTO departamentos (codigo, nome) VALUES ('aeb', 'Alimentos & Bebidas');
INSERT INTO departamentos (codigo, nome) VALUES ('compras', 'Compras & Suprimentos');
INSERT INTO departamentos (codigo, nome) VALUES ('manutencao', 'Manutenção & Engenharia');
INSERT INTO departamentos (codigo, nome) VALUES ('marketing', 'Marketing & Tarifário');
INSERT INTO departamentos (codigo, nome) VALUES ('governanca', 'Governança');
INSERT INTO departamentos (codigo, nome) VALUES ('concierge', 'Concierge, Mensageria & Recreação');
INSERT INTO departamentos (codigo, nome) VALUES ('todos', 'Todos os departamentos');

-- ------------------------------------------------------------
-- Usuários (hóspedes e equipe)
-- ------------------------------------------------------------
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('0c15ca3mykv3', 'Amanda Silva', 'amanda.silva@tatuyu.com.br', NULL, NULL, 'b320ae606aa5ef93892270d2b8fb445f6065d2ff6e7a3e20b29078bdc88c76af', 'operacional', 'manutencao', 0, 0, 0, 0, 0, 0, TIMESTAMP '2026-11-22 14:49:48', 'Primeiro acesso', TIMESTAMP '2026-11-22 14:49:49');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('8ctyj6800c21', 'frgfvfdgfh', 'cdsfd@gmail.com', '1234567890456789', '123456789876543', '4a86e8d8eb4960d89457e91461e271a504a81a203f1e3c6643f4d316b5654e10', 'hospede', NULL, 0, 0, 0, 0, 0, 0, TIMESTAMP '2026-11-22 15:19:10', NULL, TIMESTAMP '2026-11-22 15:19:10');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('f2jbss3cauzl', 'Lívia Silva', 'livia@gmail.com', '1234567890987654321234567', '123456789876543212', 'bbd6387b1f66dbd3ed261e8dc6384b73420a50182cfc47e9cf0c139283bbbe9d', 'hospede', NULL, 608, 0, 0, 0, 0, 0, TIMESTAMP '2026-11-20 23:47:54', NULL, TIMESTAMP '2026-11-20 23:47:54');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('mc4dnhxuz9pl', 'Livia Silva', 'livia.silva@tatuyu.com.br', NULL, NULL, '80419bbaa00892841411b9909c0fb4c013208e708e558dd6b06b51fbf89a8bfa', 'operacional', NULL, 0, 1, 0, 1, 0, 0, TIMESTAMP '2026-11-22 21:50:15', 'Primeiro acesso', TIMESTAMP '2026-11-22 22:21:11');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_ana', 'Ana Souza', 'ana@hospede.exemplo', NULL, NULL, '-', 'hospede', NULL, 6648, 0, 0, 0, 0, 1, TIMESTAMP '2026-09-14 20:00:00', NULL, TIMESTAMP '2026-11-22 14:58:28');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_carla', 'Carla Mendes', 'carla.mendes@tatuyu.com.br', NULL, NULL, '-', 'administrativo', 'recepcao', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-10-14 20:00:00', NULL, TIMESTAMP '2026-11-20 23:42:52');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_carlos', 'Carlos Nunes', 'carlos.nunes@tatuyu.com.br', NULL, NULL, '-', 'operacional', 'manutencao', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-10-14 20:00:00', NULL, TIMESTAMP '2026-11-20 23:42:33');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_joana', 'Joana Ribeiro', 'joana.ribeiro@tatuyu.com.br', NULL, NULL, '-', 'operacional', 'governanca', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-10-14 20:00:00', NULL, NULL);
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_julia', 'Julia Prado', 'julia@hospede.exemplo', NULL, NULL, '-', 'hospede', NULL, 350, 0, 0, 0, 0, 0, TIMESTAMP '2026-11-09 20:00:00', NULL, NULL);
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_marcos', 'Marcos Lima', 'marcos@hospede.exemplo', NULL, NULL, '-', 'hospede', NULL, 0, 0, 0, 0, 0, 0, TIMESTAMP '2026-11-09 20:00:00', 'Carla Mendes', NULL);
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_pedro', 'Pedro Costa', 'pedro.costa@tatuyu.com.br', NULL, NULL, '-', 'operacional', 'cozinha', 0, 0, 0, 0, 0, 0, TIMESTAMP '2026-10-14 20:00:00', NULL, TIMESTAMP '2026-11-20 23:42:15');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_ricardo', 'Ricardo Alves', 'ricardo.alves@tatuyu.com.br', NULL, NULL, '-', 'superadmin', NULL, 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-10-14 20:00:00', NULL, TIMESTAMP '2026-11-22 14:00:46');
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_renata', 'Renata Moraes', 'renata.moraes@tatuyu.com.br', NULL, NULL, '-', 'administrativo', 'rh', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-12-01 18:30:30', NULL, NULL);
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_fabio', 'Fábio Teixeira', 'fabio.teixeira@tatuyu.com.br', NULL, NULL, '-', 'administrativo', 'financeiro', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-12-01 18:30:30', NULL, NULL);
INSERT INTO usuarios (id, nome, email, cpf, telefone, senha_hash, papel, setor, pontos, deve_trocar_senha, aguardando_aprovacao, aguardando_setor, solicitou_reset, demo, criado_em, criado_por, ultimo_login) VALUES ('u_marina', 'Marina Lopes', 'marina.lopes@tatuyu.com.br', NULL, NULL, '-', 'administrativo', 'gerente', 0, 0, 0, 0, 0, 1, TIMESTAMP '2026-12-01 18:30:30', NULL, NULL);

-- ------------------------------------------------------------
-- Tipos de quarto, comodidades, tags, fotos e tarifas
-- ------------------------------------------------------------
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_superior', 'Quarto Superior Jardim', 'Quarto aconchegante voltado para o jardim interno, silencioso e com muita luz natural.', 'Cama queen', 2, 24, 1, '4,7', NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Smart TV 43"');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Cofre');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_superior', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_superior', 'Casal');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_superior', 'Jardim');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_superior', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_superior', 2, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_superior', 'alta', 420);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_superior', 'baixa', 320);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_superior', 'media', 380);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_deluxe', 'Deluxe Piscina', 'Acesso rápido à piscina, varanda com rede e espaço para uma cama extra.', 'Cama king ou 2 de solteiro', 3, 28, 2, '4,8', NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Varanda');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Smart TV 50"');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Cafeteira');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_deluxe', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_deluxe', 'Família');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_deluxe', 'Piscina');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_deluxe', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_deluxe', 2, 'Varanda com rede');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_deluxe', 3, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_deluxe', 'alta', 540);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_deluxe', 'baixa', 410);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_deluxe', 'media', 470);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_suite', 'Suíte Vista Rio Negro', 'Nossa suíte mais pedida: varanda privativa de frente para o Rio Negro, banheira e amenities premium.', 'Cama king', 3, 32, 3, '4,9', 'Mais reservado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Vista Rio Negro');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Varanda privativa');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Banheira');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Smart TV 55"');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Roupões');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_suite', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_suite', 'Vista Rio Negro');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_suite', 'Casal');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_suite', 'Família');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_suite', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_suite', 2, 'Varanda com vista');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_suite', 3, 'Banheiro');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_suite', 4, 'Sala');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_suite', 'alta', 690);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_suite', 'baixa', 520);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_suite', 'media', 600);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_solteiro', 'Quarto Solteiro', 'Para quem viaja sozinho a trabalho ou a passeio: cama queen só para você, mesa de trabalho, boa iluminação e janela ampla.', 'Cama queen · uso individual', 1, 16, 4, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Mesa de trabalho');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Smart TV');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_solteiro', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_solteiro', 'Solteiro');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_solteiro', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_solteiro', 2, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_solteiro', 'alta', 290);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_solteiro', 'baixa', 220);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_solteiro', 'media', 260);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_twin', 'Duplo Twin', 'Duas camas de solteiro separadas: ideal para amigos, colegas de trabalho ou irmãos.', '2 camas de solteiro', 2, 22, 5, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Smart TV');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Cofre');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_twin', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_twin', 'Amigos');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_twin', 'Trabalho');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_twin', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_twin', 2, 'Camas de solteiro');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_twin', 3, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_twin', 'alta', 390);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_twin', 'baixa', 300);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_twin', 'media', 350);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_triplo', 'Quarto Triplo', 'Espaço para três pessoas, com uma cama de casal e uma de solteiro.', 'Casal + solteiro', 3, 28, 6, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Smart TV');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Cofre');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_triplo', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_triplo', 'Família');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_triplo', 'Amigos');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_triplo', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_triplo', 2, 'Outro ângulo');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_triplo', 3, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_triplo', 'alta', 550);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_triplo', 'baixa', 420);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_triplo', 'media', 480);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_familia', 'Quarto Família', 'Para até 4 pessoas: cama de casal, beliche para as crianças e sala de estar.', 'Casal + 2 solteiro', 4, 36, 7, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Sala de estar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Smart TV');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Frigobar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Berço sob pedido');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_familia', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_familia', 'Família');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_familia', 1, 'Quarto de casal');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_familia', 2, 'Beliche das crianças');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_familia', 3, 'Sala de estar');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_familia', 4, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_familia', 'alta', 740);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_familia', 'baixa', 560);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_familia', 'media', 640);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_kids', 'Quarto Infantil Família', 'Quarto temático para famílias com crianças: beliche com escorregador, cantinho de brinquedos e kit bebê.', 'Casal + beliche infantil', 5, 38, 8, NULL, 'Para crianças');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Beliche com escorregador');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Brinquedos');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Kit bebê');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Tomadas protegidas');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_kids', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_kids', 'Família');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_kids', 'Crianças');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_kids', 1, 'Quarto com beliche');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_kids', 2, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_kids', 'alta', 780);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_kids', 'baixa', 590);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_kids', 'media', 670);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_apto', 'Apartamento Família', 'Dois quartos, sala e cozinha equipada. Ideal para grupos e estadias longas, para até 6 pessoas.', '2 quartos + sofá-cama', 6, 55, 9, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Cozinha equipada');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', '2 quartos');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Sala de estar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Máquina de lavar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_apto', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_apto', 'Família');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_apto', 'Grupos');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_apto', 1, 'Quarto de casal');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_apto', 2, 'Sala e cozinha');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_apto', 3, 'Cozinha completa');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_apto', 'alta', 1090);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_apto', 'baixa', 820);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_apto', 'media', 940);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_acessivel', 'Quarto Acessível', 'Adaptado para pessoas com mobilidade reduzida: portas largas, banheiro com barras de apoio e chuveiro sem degrau, no térreo.', 'Cama queen', 2, 26, 10, NULL, NULL);
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Banheiro adaptado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Barras de apoio');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Portas largas');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Térreo');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_acessivel', 'Café da manhã');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_acessivel', 'Acessível');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_acessivel', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_acessivel', 2, 'Banheiro adaptado');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_acessivel', 3, 'Chuveiro sem degrau');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_acessivel', 'alta', 420);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_acessivel', 'baixa', 320);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_acessivel', 'media', 380);
INSERT INTO tipos_quarto (id, nome, descricao, cama, capacidade, tamanho_m2, ordem, avaliacao, selo) VALUES ('t_presidencial', 'Suíte Presidencial', 'Nossa suíte mais exclusiva: quarto amplo, sala de estar, piscina privativa com vista para o Rio Negro e atendimento de concierge.', 'Cama king + sala', 4, 80, 11, NULL, 'Exclusivo');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Wi-Fi');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Ar-condicionado');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Piscina privativa');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Vista Rio Negro');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Sala de estar');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Concierge');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Roupões');
INSERT INTO tipo_quarto_comodidades (tipo_id, comodidade) VALUES ('t_presidencial', 'Café da manhã no quarto');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_presidencial', 'Luxo');
INSERT INTO tipo_quarto_tags (tipo_id, tag) VALUES ('t_presidencial', 'Vista Rio Negro');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_presidencial', 1, 'Quarto');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_presidencial', 2, 'Sala de estar');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_presidencial', 3, 'Piscina privativa com vista');
INSERT INTO tipo_quarto_fotos (tipo_id, ordem, legenda) VALUES ('t_presidencial', 4, 'Banheiro');
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_presidencial', 'alta', 1790);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_presidencial', 'baixa', 1290);
INSERT INTO tarifas (tipo_id, temporada, valor) VALUES ('t_presidencial', 'media', 1490);

-- ------------------------------------------------------------
-- Quartos e checklist de limpeza
-- ------------------------------------------------------------
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r101', 101, 1, 't_superior', 'sujo', TIMESTAMP '2026-11-20 23:51:07', NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r101', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r101', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r101', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r101', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r102', 102, 1, 't_superior', 'sujo', NULL, NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r102', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r102', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r102', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r102', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r103', 103, 1, 't_superior', 'limpo', TIMESTAMP '2026-11-20 23:46:27', 'Carla Mendes', NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r104', 104, 1, 't_superior', 'ocupado', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r105', 105, 1, 't_superior', 'ocupado', TIMESTAMP '2026-11-20 23:43:41', NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r106', 106, 1, 't_superior', 'bloqueado', NULL, NULL, 'Reforma do banheiro');
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r107', 107, 1, 't_acessivel', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r108', 108, 1, 't_acessivel', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r201', 201, 2, 't_deluxe', 'sujo', TIMESTAMP '2026-11-20 23:45:05', NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r201', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r201', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r201', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r201', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r202', 202, 2, 't_deluxe', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r203', 203, 2, 't_deluxe', 'sujo', TIMESTAMP '2026-11-20 23:44:52', 'Carla Mendes', NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r204', 204, 2, 't_deluxe', 'vistoria', TIMESTAMP '2026-11-20 23:46:21', 'Carla Mendes', NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r204', 1, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r204', 2, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r204', 3, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r204', 4, 1);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r205', 205, 2, 't_deluxe', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r206', 206, 2, 't_deluxe', 'sujo', NULL, NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r206', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r206', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r206', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r206', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r301', 301, 3, 't_suite', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r302', 302, 3, 't_suite', 'vistoria', TIMESTAMP '2026-11-20 23:46:40', 'Carla Mendes', NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r302', 1, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r302', 2, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r302', 3, 1);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r302', 4, 1);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r303', 303, 3, 't_suite', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r304', 304, 3, 't_suite', 'sujo', TIMESTAMP '2026-11-22 15:14:27', NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r304', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r304', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r304', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r304', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r305', 305, 3, 't_suite', 'sujo', NULL, NULL, NULL);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r305', 1, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r305', 2, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r305', 3, 0);
INSERT INTO quarto_checklist (quarto_id, item, feito) VALUES ('r305', 4, 0);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r306', 306, 3, 't_suite', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r401', 401, 4, 't_solteiro', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r402', 402, 4, 't_solteiro', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r403', 403, 4, 't_twin', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r404', 404, 4, 't_twin', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r405', 405, 4, 't_triplo', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r406', 406, 4, 't_triplo', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r407', 407, 4, 't_familia', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r408', 408, 4, 't_familia', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r501', 501, 5, 't_kids', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r502', 502, 5, 't_kids', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r503', 503, 5, 't_apto', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r504', 504, 5, 't_apto', 'limpo', NULL, NULL, NULL);
INSERT INTO quartos (id, numero, andar, tipo_id, status, status_em, status_por, motivo_bloqueio) VALUES ('r505', 505, 5, 't_presidencial', 'limpo', NULL, NULL, NULL);

-- ------------------------------------------------------------
-- Reservas, check-in online e acompanhantes
-- ------------------------------------------------------------
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('9n6kizy5cbja', 'MR-75666', 'f2jbss3cauzl', 'Lívia Silva', 'livia@gmail.com', 'r101', 't_superior', DATE '2026-11-21', DATE '2026-11-23', 2, 2, 0, 640, 32, 608, 'pix', 'app', 'finalizada', 1, 1, 'pix', TIMESTAMP '2026-11-20 23:50:46', TIMESTAMP '2026-11-20 23:51:07', TIMESTAMP '2026-11-20 23:49:02');
INSERT INTO checkin_online (reserva_id, concluido, previsao_chegada, feito_em, doc_frente_nome, doc_frente_bytes, doc_verso_nome, doc_verso_bytes) VALUES ('9n6kizy5cbja', 1, '16:00', TIMESTAMP '2026-11-20 23:50:46', 'Captura de tela 2026-06-22 174105.png', 56331, 'Captura de tela 2026-06-21 144303.png', 97347);
INSERT INTO acompanhantes (reserva_id, nome, documento, tipo) VALUES ('9n6kizy5cbja', 'Lívia Silva', '123467', 'Adulto');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('n7afqdpga9i7', 'MR-36009', 'u_ana', 'Ana Souza', 'ana@hospede.exemplo', 'r101', 't_superior', DATE '2026-11-22', DATE '2026-11-24', 2, 2, 0, 640, 32, 608, 'pix', 'app', 'confirmada', 1, 0, NULL, NULL, NULL, TIMESTAMP '2026-11-22 14:58:53');
INSERT INTO checkin_online (reserva_id, concluido, previsao_chegada, feito_em, doc_frente_nome, doc_frente_bytes, doc_verso_nome, doc_verso_bytes) VALUES ('n7afqdpga9i7', 1, '16:00', TIMESTAMP '2026-11-22 15:16:31', 'Captura de tela 2026-06-22 174105.png', 56331, 'Captura de tela 2026-06-21 144303.png', 97347);
INSERT INTO acompanhantes (reserva_id, nome, documento, tipo) VALUES ('n7afqdpga9i7', 'sthe', '12345', 'Adulto');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_ana', 'MR-48213', 'u_ana', 'Ana Souza', 'ana@hospede.exemplo', 'r304', 't_suite', DATE '2026-11-20', DATE '2026-11-23', 3, 2, 1, 1560, 78, 1482, 'pix', 'app', 'finalizada', 1, 1, 'pix', TIMESTAMP '2026-11-20 11:00:00', TIMESTAMP '2026-11-22 15:14:27', TIMESTAMP '2026-11-18 11:00:00');
INSERT INTO checkin_online (reserva_id, concluido, previsao_chegada, feito_em, doc_frente_nome, doc_frente_bytes, doc_verso_nome, doc_verso_bytes) VALUES ('res_ana', 1, '15:00', TIMESTAMP '2026-11-20 09:06:40', 'rg-frente.jpg', 210000, 'rg-verso.jpg', 198000);
INSERT INTO acompanhantes (reserva_id, nome, documento, tipo) VALUES ('res_ana', 'Rafael Souza', NULL, 'Adulto');
INSERT INTO acompanhantes (reserva_id, nome, documento, tipo) VALUES ('res_ana', 'Lia Souza', NULL, 'Criança');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_ana2', 'MR-51907', 'u_ana', 'Ana Souza', 'ana@hospede.exemplo', 'r301', 't_suite', DATE '2026-12-20', DATE '2026-12-27', 7, 2, 1, 4830, 0, 4830, 'cartao', 'app', 'confirmada', 1, 0, NULL, NULL, NULL, TIMESTAMP '2026-11-19 11:00:00');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_bruno', 'MR-47730', NULL, 'Bruno Teles', NULL, 'r201', 't_deluxe', DATE '2026-11-18', DATE '2026-11-21', 3, 2, 0, 1230, 0, 1230, 'hotel', 'recepcao', 'finalizada', 1, 1, 'dinheiro', TIMESTAMP '2026-11-18 11:00:00', TIMESTAMP '2026-11-20 23:45:05', TIMESTAMP '2026-11-13 16:00:00');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_costa', 'MR-48877', NULL, 'Família Costa', NULL, 'r302', 't_suite', DATE '2026-11-19', DATE '2026-11-24', 5, 2, 1, 2600, 0, 2600, 'cartao', 'app', 'hospedado', 1, 0, NULL, TIMESTAMP '2026-11-19 11:00:00', NULL, TIMESTAMP '2026-11-06 17:20:00');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_diego', 'MR-49870', NULL, 'Diego Alves', NULL, 'r203', 't_deluxe', DATE '2026-11-20', DATE '2026-11-22', 2, 1, 0, 820, 0, 820, 'hotel', 'recepcao', 'hospedado', 0, 0, NULL, TIMESTAMP '2026-11-20 11:00:00', NULL, TIMESTAMP '2026-11-20 00:46:40');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_helena', 'MR-47215', NULL, 'Helena Rocha', NULL, 'r104', 't_superior', DATE '2026-11-17', DATE '2026-11-24', 7, 1, 0, 2240, 0, 2240, 'cartao', 'app', 'hospedado', 1, 0, NULL, TIMESTAMP '2026-11-17 11:00:00', NULL, TIMESTAMP '2026-10-31 22:26:40');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_julia', 'MR-49555', 'u_julia', 'Julia Prado', 'julia@hospede.exemplo', 'r105', 't_superior', DATE '2026-11-21', DATE '2026-11-26', 5, 1, 0, 1600, 80, 1520, 'pix', 'app', 'hospedado', 1, 0, NULL, TIMESTAMP '2026-11-20 23:43:41', NULL, TIMESTAMP '2026-11-12 12:13:20');
INSERT INTO checkin_online (reserva_id, concluido, previsao_chegada, feito_em, doc_frente_nome, doc_frente_bytes, doc_verso_nome, doc_verso_bytes) VALUES ('res_julia', 1, '15:00', TIMESTAMP '2026-11-20 14:40:00', 'cnh-frente.jpg', 180000, 'cnh-verso.jpg', 175000);
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_lia', 'MR-46601', NULL, 'Lia Martins', NULL, 'r102', 't_superior', DATE '2026-11-15', DATE '2026-11-18', 3, 2, 0, 960, 48, 912, 'pix', 'app', 'finalizada', 1, 1, 'pix', TIMESTAMP '2026-11-15 11:00:00', TIMESTAMP '2026-11-18 07:06:40', TIMESTAMP '2026-10-26 03:33:20');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('res_marcos', 'MR-49102', 'u_marcos', 'Marcos Lima', 'marcos@hospede.exemplo', 'r204', 't_deluxe', DATE '2026-11-21', DATE '2026-11-23', 2, 2, 0, 820, 0, 820, 'cartao', 'recepcao', 'confirmada', 1, 0, NULL, NULL, NULL, TIMESTAMP '2026-11-09 20:00:00');
INSERT INTO reservas (id, codigo, hospede_id, hospede_nome, hospede_email, quarto_id, tipo_id, data_entrada, data_saida, noites, adultos, criancas, valor_bruto, desconto, total, forma_pagamento, origem, status, pago, quitada, forma_quitacao, checkin_real, checkout_real, criado_em) VALUES ('wc8m9s4cuxhd', 'MR-45085', 'u_ana', 'Ana Souza', 'ana@hospede.exemplo', 'r201', 't_deluxe', DATE '2026-11-22', DATE '2026-11-24', 2, 2, 0, 820, 41, 779, 'pix', 'app', 'confirmada', 1, 0, NULL, NULL, NULL, TIMESTAMP '2026-11-22 15:14:58');

-- ------------------------------------------------------------
-- Cardápio
-- ------------------------------------------------------------
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m1', 'Moqueca de peixe', 'Arroz, farofa e pirão · serve 2', 'Pratos', 128, 1, 1);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m2', 'Risoto de cogumelos', 'Vegetariano · sem glúten', 'Pratos', 74, 1, 2);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m3', 'Filé ao molho madeira', 'Com arroz e batatas rústicas', 'Pratos', 89, 1, 3);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m4', 'Club sandwich', 'Frango, bacon, salada e fritas', 'Lanches', 46, 1, 4);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m5', 'Hambúrguer da casa', 'Blend 180 g, queijo e cebola caramelizada', 'Lanches', 52, 1, 5);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m6', 'Pão de queijo', 'Porção com 6 unidades', 'Lanches', 22, 1, 6);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m7', 'Suco de laranja', 'Natural, 500 ml', 'Bebidas', 18, 1, 7);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m8', 'Caipirinha de limão', 'Cachaça artesanal', 'Bebidas', 32, 1, 8);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m9', 'Água com gás', '500 ml', 'Bebidas', 8, 1, 9);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m10', 'Pudim de leite', 'Receita da casa', 'Sobremesas', 24, 1, 10);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m11', 'Café da manhã no quarto', 'Frutas, pães, frios, ovos, bolo, suco e café · serve 1', 'Café da manhã', 58, 1, 11);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m12', 'Tapioca de tucumã com queijo coalho', 'O "x-caboquinho" na tapioca', 'Café da manhã', 26, 1, 12);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m13', 'Cuscuz com ovo', 'Cuscuz de milho, ovo e manteiga', 'Café da manhã', 19, 1, 13);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m14', 'Tambaqui na brasa', 'Costela de tambaqui, baião e vinagrete · serve 2', 'Sabores da Amazônia', 136, 1, 14);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m15', 'Pirarucu de casaca', 'Pirarucu desfiado, banana frita e farofa', 'Sabores da Amazônia', 94, 1, 15);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m16', 'Tacacá', 'Tucupi, jambu, goma e camarão seco', 'Sabores da Amazônia', 34, 1, 16);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m17', 'X-caboquinho', 'Pão francês, tucumã, queijo coalho e banana pacovã', 'Lanches', 28, 1, 17);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m18', 'Açaí na tigela', '500 ml com banana e granola', 'Sobremesas', 29, 1, 18);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m19', 'Mousse de cupuaçu', 'Receita da casa', 'Sobremesas', 22, 1, 19);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m20', 'Suco de cupuaçu', 'Natural, 500 ml', 'Bebidas', 18, 1, 20);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m21', 'Guaraná da Amazônia', 'Lata 350 ml', 'Bebidas', 9, 1, 21);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m22', 'Prato kids', 'Arroz, feijão, frango grelhado e batata frita', 'Infantil', 36, 1, 22);
INSERT INTO cardapio (id, nome, descricao, categoria, preco, disponivel, ordem) VALUES ('m23', 'Mini hambúrguer com suco', 'Para crianças até 12 anos', 'Infantil', 32, 1, 23);

-- ------------------------------------------------------------
-- Pedidos de room service
-- ------------------------------------------------------------
INSERT INTO pedidos (id, numero, reserva_id, hospede_id, hospede_nome, quarto_numero, status, observacao, total, criado_em, iniciado_preparo_em, saiu_entrega_em, entregue_em, atendido_por) VALUES ('o2288', 2288, 'res_ana', 'u_ana', 'Ana Souza', 304, 'entregue', NULL, 142, TIMESTAMP '2026-11-20 14:40:00', NULL, NULL, TIMESTAMP '2026-11-20 15:03:20', NULL);
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2288', 'm3', 'Filé ao molho madeira', 89, 1);
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2288', 'm5', 'Hambúrguer da casa', 52, 1);
INSERT INTO pedidos (id, numero, reserva_id, hospede_id, hospede_nome, quarto_numero, status, observacao, total, criado_em, iniciado_preparo_em, saiu_entrega_em, entregue_em, atendido_por) VALUES ('o2291', 2291, 'res_ana', 'u_ana', 'Ana Souza', 304, 'entregue', NULL, 160, TIMESTAMP '2026-11-20 23:16:40', TIMESTAMP '2026-11-20 23:20:00', TIMESTAMP '2026-11-20 23:42:22', TIMESTAMP '2026-11-20 23:42:25', 'Pedro Costa');
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2291', 'm1', 'Moqueca de peixe', 128, 1);
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2291', 'm8', 'Caipirinha de limão', 32, 1);
INSERT INTO pedidos (id, numero, reserva_id, hospede_id, hospede_nome, quarto_numero, status, observacao, total, criado_em, iniciado_preparo_em, saiu_entrega_em, entregue_em, atendido_por) VALUES ('o2295', 2295, 'res_helena', NULL, 'Helena Rocha', 104, 'preparo', 'Sem maionese em um dos sanduíches', 110, TIMESTAMP '2026-11-20 23:25:00', TIMESTAMP '2026-11-20 23:42:24', NULL, NULL, 'Pedro Costa');
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2295', 'm4', 'Club sandwich', 46, 2);
INSERT INTO itens_pedido (pedido_id, cardapio_id, nome_item, preco, quantidade) VALUES ('o2295', 'm7', 'Suco de laranja', 18, 1);

-- ------------------------------------------------------------
-- Consumo lançado na conta
-- ------------------------------------------------------------
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c1', 'res_ana', 'aeb', 'Room service #2288', 142, TIMESTAMP '2026-11-20 14:40:00', NULL);
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c2', 'res_ana', 'extras', 'Frigobar', 44.5, TIMESTAMP '2026-11-20 17:26:40', 'Carla Mendes');
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c3', 'res_ana', 'aeb', 'Room service #2291', 160, TIMESTAMP '2026-11-20 23:16:40', NULL);
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c4', 'res_bruno', 'extras', 'Frigobar', 38, TIMESTAMP '2026-11-19 10:53:20', 'Carla Mendes');
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c5', 'res_diego', 'aeb', 'Restaurante · jantar', 96, TIMESTAMP '2026-11-20 18:50:00', 'Carla Mendes');
INSERT INTO cobrancas (id, reserva_id, categoria, descricao, valor, criado_em, lancado_por) VALUES ('c6', 'res_helena', 'aeb', 'Room service #2295', 110, TIMESTAMP '2026-11-20 23:25:00', NULL);

-- ------------------------------------------------------------
-- Passeios e reservas de passeio
-- ------------------------------------------------------------
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to1', 'Passeio de barco ao Encontro das Águas', 'passeio', 180, 1800, '4 h', '09:00', 1, NULL, NULL);
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to2', 'Trilha no MUSA · Museu da Amazônia', 'passeio', 90, 900, '3 h', '05:30', 1, NULL, NULL);
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to3', 'Transfer aeroporto ↔ hotel', 'transfer', 120, 1200, 'por trecho', 'conforme o voo', 1, NULL, NULL);
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to4', 'Teatro Amazonas e centro histórico', 'passeio', 150, 1500, '5 h', '14:00', 1, NULL, NULL);
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to5', 'Jantar de culinária amazônica', 'gastronomia', 260, 2600, '2 h', '20:00', 1, NULL, NULL);
INSERT INTO passeios (id, nome, categoria, preco, pontos, duracao, horario, ativo, criado_em, criado_por) VALUES ('to6', 'Noite de música ao vivo no deck', 'evento', 0, 0, '3 h', '21:00', 1, NULL, NULL);
INSERT INTO reservas_passeio (id, passeio_id, nome_passeio, reserva_id, hospede_nome, quarto_numero, data_passeio, horario, pessoas, total, status, voo, criado_em, criado_por) VALUES ('tb1', 'to1', 'Passeio de barco ao Encontro das Águas', NULL, 'Ana Souza', 304, DATE '2026-12-01', '09:00', 2, 360, 'confirmado', NULL, SYSTIMESTAMP, NULL);
INSERT INTO reservas_passeio (id, passeio_id, nome_passeio, reserva_id, hospede_nome, quarto_numero, data_passeio, horario, pessoas, total, status, voo, criado_em, criado_por) VALUES ('tb2', 'to3', 'Transfer aeroporto ↔ hotel', NULL, 'Julia Prado', 201, DATE '2026-12-02', '14:30', 2, 120, 'confirmado', 'G3 1234 · chega 14:05', SYSTIMESTAMP, NULL);

-- ------------------------------------------------------------
-- Agendamentos (spa, restaurante, área kids)
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- Avaliações dos hóspedes
-- ------------------------------------------------------------
INSERT INTO avaliacoes (id, hospede_id, hospede_nome, reserva_id, quarto_numero, tipo_id, nota_limpeza, nota_atendimento, nota_gastronomia, nota_lazer, nota_custo, comentario, privada, criado_em, resposta, resposta_por, resposta_em) VALUES ('rv1', NULL, 'Ana Souza', NULL, 304, NULL, 5, 5, 4, 5, 4, 'Quarto impecável e equipe muito atenciosa. O café da manhã podia ter mais opções sem glúten.', 0, TIMESTAMP '2026-11-25 06:00:00', NULL, NULL, NULL);
INSERT INTO avaliacoes (id, hospede_id, hospede_nome, reserva_id, quarto_numero, tipo_id, nota_limpeza, nota_atendimento, nota_gastronomia, nota_lazer, nota_custo, comentario, privada, criado_em, resposta, resposta_por, resposta_em) VALUES ('rv2', NULL, 'Julia Prado', NULL, 201, NULL, 4, 5, 5, 4, 4, 'A moqueca do restaurante é a melhor da cidade! Voltaremos.', 0, TIMESTAMP '2026-11-19 06:00:00', 'Obrigado, Julia! Esperamos vocês de volta.', 'Ricardo Alves', NULL);
INSERT INTO avaliacoes (id, hospede_id, hospede_nome, reserva_id, quarto_numero, tipo_id, nota_limpeza, nota_atendimento, nota_gastronomia, nota_lazer, nota_custo, comentario, privada, criado_em, resposta, resposta_por, resposta_em) VALUES ('rv3', NULL, 'Marcos Lima', NULL, 306, NULL, 3, 4, 3, 4, 3, 'O ar-condicionado fazia barulho à noite. Sugiro revisar.', 1, TIMESTAMP '2026-11-29 06:00:00', NULL, NULL, NULL);
INSERT INTO avaliacoes (id, hospede_id, hospede_nome, reserva_id, quarto_numero, tipo_id, nota_limpeza, nota_atendimento, nota_gastronomia, nota_lazer, nota_custo, comentario, privada, criado_em, resposta, resposta_por, resposta_em) VALUES ('rv4', NULL, 'Helena Martins', NULL, 402, NULL, 5, 4, 4, 5, 5, 'As crianças amaram a recreação na piscina.', 0, TIMESTAMP '2026-11-11 06:00:00', NULL, NULL, NULL);

-- ------------------------------------------------------------
-- Elogios e reclamações registrados pela equipe
-- ------------------------------------------------------------
INSERT INTO aval_hospedes (id, tipo, nota, motivo, texto, hospede_id, hospede_nome, reserva_id, quarto_numero, setor, registrado_por, status, fecho, fecho_por, fecho_em, criado_em) VALUES ('ah1', 'reclamacao', NULL, 'Barulho ou festa fora de hora', 'Som alto no quarto depois da meia-noite. Os vizinhos do 104 e 106 reclamaram.', NULL, 'Bruno Teles', NULL, 105, 'governanca', 'Governança', 'aberta', NULL, NULL, NULL, TIMESTAMP '2026-12-01 13:26:01');
INSERT INTO aval_hospedes (id, tipo, nota, motivo, texto, hospede_id, hospede_nome, reserva_id, quarto_numero, setor, registrado_por, status, fecho, fecho_por, fecho_em, criado_em) VALUES ('ah2', 'avaliacao', 5, NULL, 'Muito educada com a equipe e deixou o quarto organizado.', NULL, 'Julia Ramos', NULL, 201, 'cozinha', 'Cozinha / A&B', NULL, NULL, NULL, NULL, TIMESTAMP '2026-11-30 16:26:01');
INSERT INTO aval_hospedes (id, tipo, nota, motivo, texto, hospede_id, hospede_nome, reserva_id, quarto_numero, setor, registrado_por, status, fecho, fecho_por, fecho_em, criado_em) VALUES ('ah3', 'reclamacao', NULL, 'Falta de respeito com a equipe', 'Gritou com a recepcionista no check-in por causa da fila.', NULL, 'Marcos Lima', NULL, 402, 'recepcao', 'Recepção', 'resolvida', 'Hóspede foi advertido pela gerência e pediu desculpas.', NULL, NULL, TIMESTAMP '2026-11-28 18:26:01');
INSERT INTO aval_hospedes (id, tipo, nota, motivo, texto, hospede_id, hospede_nome, reserva_id, quarto_numero, setor, registrado_por, status, fecho, fecho_por, fecho_em, criado_em) VALUES ('ah4', 'avaliacao', 2, NULL, 'Deixou toalhas molhadas no chão e restos de comida pelo quarto.', NULL, 'Bruno Teles', NULL, 105, 'governanca', 'Governança', NULL, NULL, NULL, NULL, TIMESTAMP '2026-11-30 12:26:01');

-- ------------------------------------------------------------
-- Conversas hóspede x recepção
-- ------------------------------------------------------------
INSERT INTO conversas (id, hospede_id, hospede_nome, quarto_numero, nao_lida_hospede, nao_lida_equipe, atualizado_em) VALUES ('u_ana', 'u_ana', 'Ana Souza', 101, 0, 1, TIMESTAMP '2026-11-22 15:17:41');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'equipe', 'Carla · Recepção', 'Olá, Ana! Bem-vinda ao Maré. Seu quarto 304 está pronto. Precisa de algo?', TIMESTAMP '2026-11-20 11:05:00');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'hospede', 'Ana Souza', 'Oi! Vocês têm berço disponível para o quarto?', TIMESTAMP '2026-11-20 11:10:00');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'equipe', 'Carla · Recepção', 'Temos sim! Já pedi para a governança levar em até 20 minutos.', TIMESTAMP '2026-11-20 11:12:00');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'hospede', 'Ana Souza', 'Perfeito, obrigada!', TIMESTAMP '2026-11-20 11:13:00');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'equipe', 'Carla · Recepção', 'Quais quartos estão disponiveis', TIMESTAMP '2026-11-20 23:45:53');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'hospede', 'Ana Souza', 'Late check-out?', TIMESTAMP '2026-11-22 15:17:29');
INSERT INTO mensagens (conversa_id, remetente, nome, texto, enviada_em) VALUES ('u_ana', 'hospede', 'Ana Souza', 'Chamar um táxi?', TIMESTAMP '2026-11-22 15:17:41');

-- ------------------------------------------------------------
-- Pontos de fidelidade
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- Cupons
-- ------------------------------------------------------------
INSERT INTO cupons (id, codigo, tipo, valor, min_noites, valido_ate, limite_usos, usos, ativo, campanha, criado_em, criado_por) VALUES ('cp1', 'VERAO10', 'pct', 10, 2, DATE '2027-01-30', 100, 12, 1, 'Verão', NULL, NULL);
INSERT INTO cupons (id, codigo, tipo, valor, min_noites, valido_ate, limite_usos, usos, ativo, campanha, criado_em, criado_por) VALUES ('cp2', 'BEMVINDO', 'fixo', 50, 1, DATE '2026-12-31', 50, 3, 1, 'Primeira reserva', NULL, NULL);
INSERT INTO cupons (id, codigo, tipo, valor, min_noites, valido_ate, limite_usos, usos, ativo, campanha, criado_em, criado_por) VALUES ('cp3', 'FERIADO15', 'pct', 15, 3, DATE '2026-11-26', 40, 40, 1, 'Feriado', NULL, NULL);

-- ------------------------------------------------------------
-- Promoções automáticas
-- ------------------------------------------------------------
INSERT INTO promocoes (id, regra, nome, percentual, brinde, descricao, ativo) VALUES ('pr1', 'familia', 'Família', 15, 'Criança até 12 anos não paga cama extra', '2 adultos ou mais com criança: 15% de desconto na estadia.', 1);
INSERT INTO promocoes (id, regra, nome, percentual, brinde, descricao, ativo) VALUES ('pr2', 'casal', 'Casal', 10, 'Espumante de boas-vindas no quarto', 'Estadia para 2 adultos: 10% de desconto e espumante.', 1);
INSERT INTO promocoes (id, regra, nome, percentual, brinde, descricao, ativo) VALUES ('pr3', 'crianca', 'Criança até 12 anos', 8, 'Kit de boas-vindas infantil e Kids Club grátis', 'Com crianças até 12 anos: 8% de desconto e Kids Club incluso.', 1);
INSERT INTO promocoes (id, regra, nome, percentual, brinde, descricao, ativo) VALUES ('pr4', 'aniversario', 'Aniversariante', 20, 'Bolo e decoração no quarto', 'Faz aniversário durante a estadia? 20% de desconto e bolo.', 1);
INSERT INTO promocoes (id, regra, nome, percentual, brinde, descricao, ativo) VALUES ('pr5', 'fds', 'Fim de semana', 12, 'Late check-out até 15h no domingo', 'Estadias com noite de sexta ou sábado: 12% de desconto.', 1);

-- ------------------------------------------------------------
-- Pacotes
-- ------------------------------------------------------------
INSERT INTO pacotes (id, tipo, nome, descricao, desconto, ativo, criado_em) VALUES ('p1', 'promocional', 'Réveillon às margens do Rio Negro', '4 noites + ceia de Ano-Novo', 15, 1, TIMESTAMP '2026-10-14 20:00:00');
INSERT INTO pacotes (id, tipo, nome, descricao, desconto, ativo, criado_em) VALUES ('p2', 'promocional', 'Fim de semana Spa', '2 noites + massagem relaxante', 10, 1, TIMESTAMP '2026-10-14 20:00:00');
INSERT INTO pacotes (id, tipo, nome, descricao, desconto, ativo, criado_em) VALUES ('p3', 'promocional', 'Late check-out Clube Tatuyu', 'Saída até 15h para nível Ouro ou acima', 0, 0, TIMESTAMP '2026-10-14 20:00:00');
INSERT INTO pacotes (id, tipo, nome, noites, tipo_quarto_id, imagem, min_noites, preco_por_pessoa, ordem, ativo) VALUES ('pk_v1', 'viagem', 'Aéreo + hotel · Amazônia essencial', 3, 't_superior', 'exp-piscina', NULL, NULL, 1, 1);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v1', 'São Paulo (GRU)', 1290);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v1', 'Rio de Janeiro (GIG)', 1340);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v1', 'Brasília (BSB)', 990);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v1', 'Belo Horizonte (CNF)', 1190);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v1', 'Recife (REC)', 1250);
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v1', 1, 'Passagem aérea ida e volta');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v1', 2, '3 noites com café da manhã');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v1', 3, 'Transfer aeroporto ↔ hotel');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v1', 4, 'Passeio de barco ao Encontro das Águas');
INSERT INTO pacotes (id, tipo, nome, noites, tipo_quarto_id, imagem, min_noites, preco_por_pessoa, ordem, ativo) VALUES ('pk_v2', 'viagem', 'Aéreo + hotel · Suíte Vista Rio Negro', 4, 't_suite', 'exp-spa', NULL, NULL, 2, 1);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v2', 'São Paulo (GRU)', 2490);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v2', 'Rio de Janeiro (GIG)', 2560);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v2', 'Brasília (BSB)', 2190);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v2', 'Belo Horizonte (CNF)', 2390);
INSERT INTO pacote_origens (pacote_id, origem, valor) VALUES ('pk_v2', 'Porto Alegre (POA)', 2690);
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v2', 1, 'Passagem aérea ida e volta');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v2', 2, '4 noites na suíte com vista para o rio');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v2', 3, 'Transfer aeroporto ↔ hotel');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v2', 4, '1 massagem relaxante no spa');
INSERT INTO pacote_inclui (pacote_id, ordem, item) VALUES ('pk_v2', 5, 'Jantar de culinária amazônica');
INSERT INTO pacotes (id, tipo, nome, noites, tipo_quarto_id, imagem, min_noites, preco_por_pessoa, ordem, ativo) VALUES ('pk_p1', 'passeios', 'Amazônia em 3 dias', NULL, NULL, 'exp-familia', 2, 690, 3, 1);
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p1', 1, 'Passeio de barco ao Encontro das Águas');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p1', 2, 'Trilha no MUSA · Museu da Amazônia');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p1', 3, 'Praia privativa no Rio Negro com almoço');
INSERT INTO pacotes (id, tipo, nome, noites, tipo_quarto_id, imagem, min_noites, preco_por_pessoa, ordem, ativo) VALUES ('pk_p2', 'passeios', 'Aventura em 5 dias', NULL, NULL, 'exp-piscina', 4, 1190, 4, 1);
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p2', 1, 'Passeio de barco ao Encontro das Águas');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p2', 2, 'Parque aquático');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p2', 3, 'Trilha na selva com guia');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p2', 4, 'Praia privativa e pôr do sol no rio');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p2', 5, 'Teatro Amazonas e centro histórico');
INSERT INTO pacotes (id, tipo, nome, noites, tipo_quarto_id, imagem, min_noites, preco_por_pessoa, ordem, ativo) VALUES ('pk_p3', 'passeios', 'Família na Amazônia · 2 dias', NULL, NULL, 'exp-familia', 2, 420, 5, 1);
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p3', 1, 'Parque aquático com área infantil');
INSERT INTO pacote_roteiro (pacote_id, dia, atividade) VALUES ('pk_p3', 2, 'Botos e comunidade ribeirinha de barco');

-- ------------------------------------------------------------
-- Taxas e histórico de alterações
-- ------------------------------------------------------------
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_servico', 'Taxa de serviço (10%)', 'aeb', 'percent', 10, 'Sobre room service, restaurante e bar. Repassada à equipe como gorjeta.', 1, 18420, 612);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_servico', DATE '2024-01-02', 12, 10, 'Direção');
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_turismo', 'Taxa de turismo municipal', 'governo', 'diaria', 6, 'Por diária de cada quarto ocupado. Repassada à prefeitura.', 1, 4380, 730);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_turismo', DATE '2025-01-01', 5, 6, 'Financeiro');
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_late', 'Late check-out (até 18h)', 'hospedagem', 'fixo', 150, 'Saída depois do horário, sujeita à disponibilidade.', 1, 6750, 45);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_late', DATE '2025-07-01', 120, 150, 'Gerência');
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_early', 'Early check-in (a partir das 9h)', 'hospedagem', 'fixo', 120, 'Entrada antes do horário, sujeita à disponibilidade.', 1, 3240, 27);
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_cama', 'Cama extra', 'hospedagem', 'diaria', 90, 'Por diária. Crianças até 12 anos no quarto dos pais não pagam.', 1, 5130, 57);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_cama', DATE '2025-03-10', 80, 90, 'Gerência');
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_pet', 'Taxa pet', 'hospedagem', 'diaria', 80, 'Pets de até 10 kg, por diária.', 1, 2240, 28);
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_cancel', 'Cancelamento fora do prazo', 'hospedagem', 'primeira', 100, '100% da primeira diária quando o cancelamento é feito a menos de 48 h da chegada.', 1, 7360, 19);
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_fumo', 'Multa de limpeza (fumar no quarto)', 'servicos', 'fixo', 300, 'Limpeza especial de cortinas, estofados e enxoval.', 1, 900, 3);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_fumo', DATE '2024-06-01', 250, 300, 'Direção');
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_lav', 'Lavanderia expressa', 'servicos', 'fixo', 45, 'Por peça, entrega no mesmo dia.', 1, 2925, 65);
INSERT INTO taxas (id, nome, categoria, tipo, valor, descricao, ativo, receita_base, usos_base) VALUES ('tx_estac', 'Estacionamento', 'servicos', 'diaria', 35, 'Por diária, com manobrista.', 1, 8960, 256);
INSERT INTO taxas_historico (taxa_id, alterado_em, valor_de, valor_para, por) VALUES ('tx_estac', DATE '2025-01-01', 30, 35, 'Financeiro');

-- ------------------------------------------------------------
-- Desconto/acréscimo por antecedência e projeção por temporada
-- ------------------------------------------------------------
INSERT INTO antecedencia_faixas (min_dias, percentual, nome) VALUES (60, -15, '60 dias ou mais');
INSERT INTO antecedencia_faixas (min_dias, percentual, nome) VALUES (30, -10, '30 a 59 dias');
INSERT INTO antecedencia_faixas (min_dias, percentual, nome) VALUES (7, 0, '7 a 29 dias');
INSERT INTO antecedencia_faixas (min_dias, percentual, nome) VALUES (0, 10, 'Menos de 7 dias');
INSERT INTO projecao_temporada (temporada, temporarios, horas_extras, ferias_pct) VALUES ('alta', 6, 15, NULL);
INSERT INTO projecao_temporada (temporada, temporarios, horas_extras, ferias_pct) VALUES ('media', 3, 8, NULL);
INSERT INTO projecao_temporada (temporada, temporarios, horas_extras, ferias_pct) VALUES ('baixa', 0, 0, 20);

-- ------------------------------------------------------------
-- Chamados de manutenção e amenities
-- ------------------------------------------------------------
INSERT INTO chamados (id, tipo, quarto_numero, hospede_id, hospede_nome, reserva_id, origem, prioridade, status, resumo, foto, criado_em, iniciado_em, responsavel) VALUES ('q1', 'manutencao', 304, 'u_ana', 'Ana Souza', 'res_ana', 'Hóspede', 'alta', 'aberto', 'Banheiro: a torneira da pia está pingando sem parar e molhando o chão', NULL, TIMESTAMP '2026-11-20 23:08:20', NULL, NULL);
INSERT INTO chamados (id, tipo, quarto_numero, hospede_id, hospede_nome, reserva_id, origem, prioridade, status, resumo, foto, criado_em, iniciado_em, responsavel) VALUES ('q2', 'amenities', 302, NULL, 'Família Costa', 'res_costa', 'Hóspede', 'media', 'aberto', '2× Toalhas extras, 1× Travesseiro', NULL, TIMESTAMP '2026-11-20 22:43:20', NULL, NULL);
INSERT INTO chamados (id, tipo, quarto_numero, hospede_id, hospede_nome, reserva_id, origem, prioridade, status, resumo, foto, criado_em, iniciado_em, responsavel) VALUES ('q3', 'manutencao', 203, NULL, 'Diego Alves', 'res_diego', 'Recepção · Carla Mendes', 'media', 'andamento', 'Ar-condicionado: não está gelando', NULL, TIMESTAMP '2026-11-20 20:13:20', TIMESTAMP '2026-11-20 21:36:40', 'Carlos Nunes');
INSERT INTO chamados (id, tipo, quarto_numero, hospede_id, hospede_nome, reserva_id, origem, prioridade, status, resumo, foto, criado_em, iniciado_em, responsavel) VALUES ('q4', 'manutencao', NULL, NULL, NULL, NULL, 'Operacional · Joana Ribeiro', 'baixa', 'aberto', 'Lâmpada queimada no corredor do 3º andar', NULL, TIMESTAMP '2026-11-20 18:50:00', NULL, NULL);

-- ------------------------------------------------------------
-- Concierge e mensageria
-- ------------------------------------------------------------
INSERT INTO concierge (id, tipo, quarto_numero, descricao, etiqueta, status, responsavel, criado_por, criado_em, concluido_em) VALUES ('cg1', 'bagagem', 304, 'Levar 3 malas ao quarto (check-in)', 'B-12', 'aberto', NULL, 'Recepção', TIMESTAMP '2026-12-01 05:00:00', NULL);
INSERT INTO concierge (id, tipo, quarto_numero, descricao, etiqueta, status, responsavel, criado_por, criado_em, concluido_em) VALUES ('cg2', 'valet', 201, 'Trazer o carro placa ABC1D23 à entrada', NULL, 'andamento', 'Bruno Lopes', 'Recepção', TIMESTAMP '2026-12-01 06:00:00', NULL);
INSERT INTO concierge (id, tipo, quarto_numero, descricao, etiqueta, status, responsavel, criado_por, criado_em, concluido_em) VALUES ('cg3', 'recreacao', 402, 'Monitoria infantil às 15h na piscina (2 crianças)', NULL, 'aberto', NULL, 'Hóspede', TIMESTAMP '2026-12-01 07:00:00', NULL);
INSERT INTO concierge (id, tipo, quarto_numero, descricao, etiqueta, status, responsavel, criado_por, criado_em, concluido_em) VALUES ('cg4', 'guarda', 105, 'Guardar 2 malas até as 18h (late check-out)', 'G-04', 'concluido', NULL, 'Recepção', TIMESTAMP '2026-11-30 08:00:00', NULL);

-- ------------------------------------------------------------
-- Achados e perdidos
-- ------------------------------------------------------------
INSERT INTO achados_perdidos (id, item, local_achado, data_achado, etiqueta, status, devolvido_para, registrado_por, concluido_em, concluido_por) VALUES ('lf1', 'Carregador de celular', 'Quarto 204', DATE '2026-11-28', 'A-3', 'guardado', NULL, 'Joana Ribeiro', NULL, NULL);
INSERT INTO achados_perdidos (id, item, local_achado, data_achado, etiqueta, status, devolvido_para, registrado_por, concluido_em, concluido_por) VALUES ('lf2', 'Óculos de sol', 'Piscina', DATE '2026-08-19', 'A-2', 'guardado', NULL, 'Bruno Lopes', NULL, NULL);
INSERT INTO achados_perdidos (id, item, local_achado, data_achado, etiqueta, status, devolvido_para, registrado_por, concluido_em, concluido_por) VALUES ('lf3', 'Relógio de pulso', 'Restaurante', DATE '2026-11-01', 'A-1', 'devolvido', 'Ana Souza (documento conferido)', 'Carla Mendes', NULL, NULL);

-- ------------------------------------------------------------
-- Manutenção preventiva
-- ------------------------------------------------------------
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv1', 'Piscina', 'Medir cloro e pH e limpar a superfície', 1, DATE '2026-11-30', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv2', 'Piscina', 'Limpar o filtro e aspirar o fundo', 7, DATE '2026-11-22', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv3', 'Academia', 'Revisar esteiras, bicicletas e cabos dos aparelhos', 7, DATE '2026-11-28', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv4', 'Academia', 'Limpar e lubrificar os aparelhos', 30, DATE '2026-11-19', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv5', 'Brinquedoteca (Kids Club)', 'Conferir brinquedos quebrados, pontas soltas e peças pequenas', 7, DATE '2026-11-23', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv6', 'Playground', 'Revisar parafusos, balanços, escorregador e piso de borracha', 15, DATE '2026-11-27', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv7', 'Ar-condicionado central', 'Limpar os filtros dos aparelhos dos quartos', 30, DATE '2026-10-31', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv8', 'Elevadores', 'Revisão mensal da empresa contratada', 30, DATE '2026-11-11', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv9', 'Gerador', 'Teste de funcionamento com carga', 30, DATE '2026-11-16', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv10', 'Caixa d''água', 'Limpeza e análise da água', 180, DATE '2026-08-23', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv11', 'Portaria e câmeras', 'Conferir câmeras, alarmes e validade dos extintores', 30, DATE '2026-11-02', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv12', 'Spa e sauna', 'Revisar resistência e termostato da sauna', 15, DATE '2026-11-25', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv13', 'Fachada e jardim', 'Poda, irrigação e iluminação externa', 7, DATE '2026-11-29', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv14', 'Rede elétrica', 'Revisar os quadros de energia', 90, DATE '2026-10-22', NULL);
INSERT INTO preventivas (id, area, tarefa, a_cada_dias, ultima_vez, feito_por) VALUES ('pv15', 'Quadra esportiva', 'Conferir redes, piso e iluminação', 30, DATE '2026-11-21', NULL);

-- ------------------------------------------------------------
-- Áreas comuns (interdição)
-- ------------------------------------------------------------
INSERT INTO areas_status (id, area, interditada, motivo, desde, por) VALUES ('piscina', 'Piscina', 0, NULL, NULL, NULL);
INSERT INTO areas_status (id, area, interditada, motivo, desde, por) VALUES ('sauna', 'Spa e sauna', 1, 'Resistência da sauna queimada', DATE '2026-11-30', NULL);

-- ------------------------------------------------------------
-- Gatilhos de notificação e log
-- ------------------------------------------------------------
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg1', 1, 'Reserva confirmada', 'Envia e-mail ou WhatsApp com o comprovante e a política de cancelamento', 'Hóspede', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg2', 2, 'Dois dias antes da chegada', 'Envia lembrete e convite para o check-in digital', 'Hóspede', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg3', 3, 'Pagamento não confirmado no prazo', 'Avisa a recepção para cobrar ou cancelar a reserva', 'Recepção', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg4', 4, 'Hóspede não chegou (no-show)', 'Avisa a recepção e o financeiro para cobrar a primeira diária', 'Recepção e financeiro', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg5', 5, 'Check-out feito', 'Quarto vira “sujo” para a governança e o hóspede recebe a pesquisa de satisfação', 'Governança e hóspede', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg6', 6, 'Conta a pagar vencida', 'Avisa o financeiro e a direção', 'Financeiro e direção', 1);
INSERT INTO gatilhos (id, ordem, quando, acao, quem, ativo) VALUES ('tg7', 7, 'Achado passou do prazo de guarda', 'Avisa a governança para doar ou descartar', 'Governança', 1);
INSERT INTO gatilhos_log (id, em, titulo, texto) VALUES ('tl1', TIMESTAMP '2026-11-30 14:00:00', 'Reserva confirmada', 'Comprovante enviado para Julia Prado.');
INSERT INTO gatilhos_log (id, em, titulo, texto) VALUES ('tl2', TIMESTAMP '2026-11-30 08:00:00', 'Check-out feito', 'Quarto 101 virou “sujo” e a pesquisa de satisfação foi enviada.');

-- ------------------------------------------------------------
-- Funcionários
-- ------------------------------------------------------------
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st1', '1001', 'Ricardo Alves', NULL, NULL, NULL, 'ricardo.alves@tatuyu.com.br', 'direcao', 'Gerente geral', 'Comercial 5x2', 'Comercial', 12500, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st2', '1002', 'Carla Mendes', NULL, NULL, NULL, 'carla.mendes@tatuyu.com.br', 'recepcao', 'Supervisor(a) de recepção', '6x1', 'Manhã', 4200, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st3', '1003', 'Joana Ribeiro', NULL, NULL, NULL, 'joana.ribeiro@tatuyu.com.br', 'governanca', 'Governanta', '6x1', 'Manhã', 3900, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st4', '1004', 'Carlos Nunes', NULL, NULL, NULL, 'carlos.nunes@tatuyu.com.br', 'manutencao', 'Técnico(a) de manutenção', '12x36', 'Noite', 3600, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st5', '1005', 'Pedro Costa', NULL, NULL, NULL, 'pedro.costa@tatuyu.com.br', 'aeb', 'Chef de cozinha', '6x1', 'Tarde', 6800, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st6', '1006', 'Bruno Lopes', NULL, NULL, NULL, 'bruno.lopes@tatuyu.com.br', 'concierge', 'Mensageiro(a)', '12x36', 'Noite', 2400, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st7', '1007', 'Fernanda Dias', NULL, NULL, NULL, 'fernanda.dias@tatuyu.com.br', 'adm', 'Analista financeiro', 'Comercial 5x2', 'Comercial', 5200, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st8', '1008', 'Rita Gomes', NULL, NULL, NULL, 'rita.gomes@tatuyu.com.br', 'governanca', 'Camareira / Camareiro', '6x1', 'Tarde', 2300, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st9', '1009', 'Renata Moraes', NULL, NULL, NULL, 'renata.moraes@tatuyu.com.br', 'adm', 'Auxiliar administrativo', 'Comercial 5x2', 'Comercial', 3100, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st10', '1010', 'Fábio Teixeira', NULL, NULL, NULL, 'fabio.teixeira@tatuyu.com.br', 'adm', 'Controller', 'Comercial 5x2', 'Comercial', 7400, 1, 1, 1, NULL, NULL);
INSERT INTO funcionarios (id, matricula, nome, cpf, nascimento, telefone, email, depto, cargo, regime, turno, salario, vale_transporte, vale_refeicao, ativo, criado_em, criado_por) VALUES ('st11', '1011', 'Marina Lopes', NULL, NULL, NULL, 'marina.lopes@tatuyu.com.br', 'direcao', 'Gerente geral', 'Comercial 5x2', 'Comercial', 11000, 1, 1, 1, NULL, NULL);

-- ------------------------------------------------------------
-- Ponto
-- ------------------------------------------------------------
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-30', 'st2', DATE '2026-11-30', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-30', 'st3', DATE '2026-11-30', 360, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-30', 'st4', DATE '2026-11-30', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-30', 'st5', DATE '2026-11-30', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-30', 'st6', DATE '2026-11-30', 1338, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-30', 'st7', DATE '2026-11-30', 480, 1095);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-30', 'st8', DATE '2026-11-30', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-28', 'st2', DATE '2026-11-28', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-28', 'st3', DATE '2026-11-28', 360, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-28', 'st4', DATE '2026-11-28', 1338, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-28', 'st5', DATE '2026-11-28', 840, 1395);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-28', 'st6', DATE '2026-11-28', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-28', 'st7', DATE '2026-11-28', 480, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-27', 'st2', DATE '2026-11-27', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-27', 'st3', DATE '2026-11-27', 378, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-27', 'st4', DATE '2026-11-27', 1320, 1875);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-27', 'st5', DATE '2026-11-27', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-27', 'st6', DATE '2026-11-27', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-27', 'st8', DATE '2026-11-27', 858, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-26', 'st2', DATE '2026-11-26', 378, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-26', 'st3', DATE '2026-11-26', 360, 915);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-26', 'st4', DATE '2026-11-26', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-26', 'st5', DATE '2026-11-26', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-26', 'st7', DATE '2026-11-26', 498, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-26', 'st8', DATE '2026-11-26', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-25', 'st2', DATE '2026-11-25', 366, 915);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-25', 'st3', DATE '2026-11-25', 360, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-25', 'st4', DATE '2026-11-25', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-25', 'st6', DATE '2026-11-25', 1338, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-25', 'st7', DATE '2026-11-25', 480, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-25', 'st8', DATE '2026-11-25', 840, 1395);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-24', 'st2', DATE '2026-11-24', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-24', 'st3', DATE '2026-11-24', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-24', 'st5', DATE '2026-11-24', 858, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-24', 'st6', DATE '2026-11-24', 1326, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-24', 'st7', DATE '2026-11-24', 486, 1095);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-24', 'st8', DATE '2026-11-24', 846, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-23', 'st2', DATE '2026-11-23', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-23', 'st4', DATE '2026-11-23', 1338, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-23', 'st5', DATE '2026-11-23', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-23', 'st6', DATE '2026-11-23', 1320, 1875);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-23', 'st7', DATE '2026-11-23', 480, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-23', 'st8', DATE '2026-11-23', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-21', 'st2', DATE '2026-11-21', 378, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-21', 'st3', DATE '2026-11-21', 360, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-21', 'st4', DATE '2026-11-21', 1320, 1875);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-21', 'st5', DATE '2026-11-21', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-21', 'st6', DATE '2026-11-21', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-21', 'st7', DATE '2026-11-21', 498, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-21', 'st8', DATE '2026-11-21', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-20', 'st2', DATE '2026-11-20', 366, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-20', 'st3', DATE '2026-11-20', 360, 915);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-20', 'st4', DATE '2026-11-20', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-20', 'st5', DATE '2026-11-20', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-20', 'st6', DATE '2026-11-20', 1338, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-20', 'st7', DATE '2026-11-20', 480, 1020);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st8_2026-11-20', 'st8', DATE '2026-11-20', 840, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st2_2026-11-19', 'st2', DATE '2026-11-19', 366, 915);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st3_2026-11-19', 'st3', DATE '2026-11-19', 360, 840);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st4_2026-11-19', 'st4', DATE '2026-11-19', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st5_2026-11-19', 'st5', DATE '2026-11-19', 858, 1320);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st6_2026-11-19', 'st6', DATE '2026-11-19', 1320, 1800);
INSERT INTO ponto (id, funcionario_id, data_ponto, entrada_min, saida_min) VALUES ('pt_st7_2026-11-19', 'st7', DATE '2026-11-19', 480, 1020);

-- ------------------------------------------------------------
-- Escalas
-- ------------------------------------------------------------

-- ------------------------------------------------------------
-- Férias e afastamentos
-- ------------------------------------------------------------
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe1', 'st8', 'Férias', DATE '2026-12-21', DATE '2027-01-04', 'pendente', 'Primeiras férias', TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe2', 'st4', 'Atestado médico', DATE '2026-11-30', DATE '2026-12-02', 'aprovado', 'Gripe (3 dias)', TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe3', 'st5', 'Férias', DATE '2026-10-02', DATE '2026-10-31', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe4', 'st3', 'Férias', DATE '2027-01-15', DATE '2027-01-29', 'pendente', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe5', 'st1', 'Férias', DATE '2026-07-04', DATE '2026-08-02', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe6', 'st2', 'Férias', DATE '2026-05-05', DATE '2026-06-03', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe7', 'st7', 'Férias', DATE '2026-09-02', DATE '2026-09-16', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe8', 'st10', 'Férias', DATE '2026-03-26', DATE '2026-04-24', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe9', 'st11', 'Férias', DATE '2026-08-03', DATE '2026-09-01', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);
INSERT INTO ferias (id, funcionario_id, tipo, inicio, fim, status, observacao, solicitado_em, solicitado_por, decidido_por) VALUES ('fe10', 'st9', 'Férias', DATE '2026-10-02', DATE '2026-10-16', 'aprovado', NULL, TIMESTAMP '2026-12-01 18:26:01', NULL, NULL);

-- ------------------------------------------------------------
-- Cursos e treinamentos
-- ------------------------------------------------------------
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr1', 'Boas-vindas e cultura do hotel', 0);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr1', 'todos');
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr2', 'Atendimento ao hóspede', 24);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr2', 'recepcao');
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr2', 'concierge');
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr2', 'aeb');
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr3', 'Brigada de incêndio', 12);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr3', 'todos');
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr4', 'Boas práticas de higiene', 12);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr4', 'aeb');
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr4', 'governanca');
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr5', 'NR-10 · segurança em eletricidade', 24);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr5', 'manutencao');
INSERT INTO cursos (id, nome, validade_meses) VALUES ('tr6', 'LGPD · dados dos hóspedes', 24);
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr6', 'recepcao');
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr6', 'adm');
INSERT INTO curso_deptos (curso_id, depto) VALUES ('tr6', 'direcao');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st1_tr1', 'st1', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st2_tr1', 'st2', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st3_tr1', 'st3', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st4_tr1', 'st4', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st5_tr1', 'st5', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st6_tr1', 'st6', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st7_tr1', 'st7', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st9_tr1', 'st9', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st10_tr1', 'st10', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st11_tr1', 'st11', 'tr1', DATE '2024-01-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st1_tr3', 'st1', 'tr3', DATE '2026-05-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st2_tr3', 'st2', 'tr3', DATE '2026-05-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st3_tr3', 'st3', 'tr3', DATE '2026-05-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st5_tr3', 'st5', 'tr3', DATE '2026-05-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st7_tr3', 'st7', 'tr3', DATE '2026-05-15');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st4_tr3', 'st4', 'tr3', DATE '2025-10-27');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st6_tr3', 'st6', 'tr3', DATE '2025-10-27');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st2_tr2', 'st2', 'tr2', DATE '2026-02-04');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st6_tr2', 'st6', 'tr2', DATE '2026-08-23');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st5_tr4', 'st5', 'tr4', DATE '2026-09-02');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st3_tr4', 'st3', 'tr4', DATE '2025-11-16');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st4_tr5', 'st4', 'tr5', DATE '2025-07-19');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st2_tr6', 'st2', 'tr6', DATE '2026-10-02');
INSERT INTO treinamentos (id, funcionario_id, curso_id, data_curso) VALUES ('st7_tr6', 'st7', 'tr6', DATE '2026-08-03');

-- ------------------------------------------------------------
-- Vagas e candidatos
-- ------------------------------------------------------------
INSERT INTO vagas (id, depto, cargo, qtd, observacao, status, desde) VALUES ('vg1', 'governanca', 'Camareira / Camareiro', 2, NULL, 'aberta', DATE '2026-11-19');
INSERT INTO vagas (id, depto, cargo, qtd, observacao, status, desde) VALUES ('vg2', 'recepcao', 'Recepcionista', 1, 'Turno da noite', 'aberta', DATE '2026-11-26');
INSERT INTO vagas (id, depto, cargo, qtd, observacao, status, desde) VALUES ('vg3', 'aeb', 'Garçom / Garçonete', 1, NULL, 'fechada', DATE '2026-10-22');
INSERT INTO candidatos (id, vaga_id, area, nome, contato, etapa, origem, recebido_em, enviado_em, curriculo, entrevista_data, entrevista_hora, entrevista_local, entrevista_status) VALUES ('cd1', 'vg1', NULL, 'Mariana Alves', '(11) 98888-1010', 'triagem', NULL, DATE '2026-11-28', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO candidatos (id, vaga_id, area, nome, contato, etapa, origem, recebido_em, enviado_em, curriculo, entrevista_data, entrevista_hora, entrevista_local, entrevista_status) VALUES ('cd2', 'vg1', NULL, 'Josefa Lima', '(11) 97777-2020', 'entrevista', NULL, DATE '2026-11-25', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO candidatos (id, vaga_id, area, nome, contato, etapa, origem, recebido_em, enviado_em, curriculo, entrevista_data, entrevista_hora, entrevista_local, entrevista_status) VALUES ('cd3', 'vg1', NULL, 'Patrícia Rocha', '(11) 96666-3030', 'proposta', NULL, DATE '2026-11-23', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO candidatos (id, vaga_id, area, nome, contato, etapa, origem, recebido_em, enviado_em, curriculo, entrevista_data, entrevista_hora, entrevista_local, entrevista_status) VALUES ('cd4', 'vg2', NULL, 'Lucas Ferreira', '(11) 95555-4040', 'entrevista', NULL, DATE '2026-11-29', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO candidatos (id, vaga_id, area, nome, contato, etapa, origem, recebido_em, enviado_em, curriculo, entrevista_data, entrevista_hora, entrevista_local, entrevista_status) VALUES ('cd5', 'vg2', NULL, 'Bianca Torres', '(11) 94444-5050', 'triagem', NULL, DATE '2026-11-30', NULL, NULL, NULL, NULL, NULL, NULL);

-- ------------------------------------------------------------
-- Gorjetas do mês
-- ------------------------------------------------------------
INSERT INTO gorjetas (mes, total) VALUES ('2026-12', 6400);

-- ------------------------------------------------------------
-- Transações (entradas e saídas)
-- ------------------------------------------------------------
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('bcn7as2la9ph', 'in', 'hospedagem', 'Reserva MR-36009 · Ana Souza', 608, 'pix', 'n7afqdpga9i7', TIMESTAMP '2026-11-22 14:58:54', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('f4cpttrt78br', 'in', 'hospedagem', 'Hospedagem MR-47730 · Bruno Teles', 1230, 'dinheiro', 'res_bruno', TIMESTAMP '2026-11-20 23:45:04', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('mrwjlq5zcbq4', 'in', 'hospedagem', 'Reserva MR-75666 · Lívia Silva', 608, 'pix', '9n6kizy5cbja', TIMESTAMP '2026-11-20 23:49:02', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('o6o003p378i3', 'in', 'extras', 'Consumos MR-47730 · Bruno Teles', 38, 'dinheiro', 'res_bruno', TIMESTAMP '2026-11-20 23:45:04', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_ago_e', 'in', 'extras', 'A&B e extras consolidados de agosto (exemplo)', 42800, NULL, NULL, TIMESTAMP '2026-08-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_ago_h', 'in', 'hospedagem', 'Hospedagem consolidada de agosto (exemplo)', 201300, NULL, NULL, TIMESTAMP '2026-08-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_d1', 'out', 'fornecedores', 'Lavanderia terceirizada · novembro', 6400, NULL, NULL, TIMESTAMP '2026-11-09 20:00:00', 'Carla Mendes');
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_d2', 'out', 'manutencao', 'Peças de manutenção', 2720, NULL, NULL, TIMESTAMP '2026-11-18 11:00:00', 'Carla Mendes');
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_jul_e', 'in', 'extras', 'A&B e extras consolidados de julho (exemplo)', 61200, NULL, NULL, TIMESTAMP '2026-07-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_jul_h', 'in', 'hospedagem', 'Hospedagem consolidada de julho (exemplo)', 268900, NULL, NULL, TIMESTAMP '2026-07-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_jun_e', 'in', 'extras', 'A&B e extras consolidados de junho (exemplo)', 38100, NULL, NULL, TIMESTAMP '2026-06-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_jun_h', 'in', 'hospedagem', 'Hospedagem consolidada de junho (exemplo)', 182400, NULL, NULL, TIMESTAMP '2026-06-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_nov_e', 'in', 'extras', 'A&B e extras de 1 a 14 de novembro (exemplo)', 24900, NULL, NULL, TIMESTAMP '2026-11-09 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_nov_h', 'in', 'hospedagem', 'Hospedagem de 1 a 14 de novembro (exemplo)', 118300, NULL, NULL, TIMESTAMP '2026-11-09 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_out_e', 'in', 'extras', 'A&B e extras consolidados de outubro (exemplo)', 47600, NULL, NULL, TIMESTAMP '2026-10-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_out_h', 'in', 'hospedagem', 'Hospedagem consolidada de outubro (exemplo)', 214500, NULL, NULL, TIMESTAMP '2026-10-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r1', 'in', 'hospedagem', 'Reserva MR-46601 · Lia Martins', 912, 'pix', 'res_lia', TIMESTAMP '2026-10-26 03:33:20', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r2', 'in', 'hospedagem', 'Reserva MR-47215 · Helena Rocha', 2240, 'cartao', 'res_helena', TIMESTAMP '2026-10-31 22:26:40', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r3', 'in', 'hospedagem', 'Reserva MR-48877 · Família Costa', 2600, 'cartao', 'res_costa', TIMESTAMP '2026-11-06 17:20:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r4', 'in', 'hospedagem', 'Reserva MR-49102 · Marcos Lima', 820, 'cartao', 'res_marcos', TIMESTAMP '2026-11-09 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r5', 'in', 'hospedagem', 'Reserva MR-49555 · Julia Prado', 1520, 'pix', 'res_julia', TIMESTAMP '2026-11-12 12:13:20', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r6', 'in', 'hospedagem', 'Reserva MR-48213 · Ana Souza', 1482, 'pix', 'res_ana', TIMESTAMP '2026-11-18 11:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_r7', 'in', 'hospedagem', 'Reserva MR-51907 · Ana Souza', 4830, 'cartao', 'res_ana2', TIMESTAMP '2026-11-19 11:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_set_e', 'in', 'extras', 'A&B e extras consolidados de setembro (exemplo)', 40100, NULL, NULL, TIMESTAMP '2026-09-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('tx_set_h', 'in', 'hospedagem', 'Hospedagem consolidada de setembro (exemplo)', 189700, NULL, NULL, TIMESTAMP '2026-09-14 20:00:00', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('v3zjsn6duxo5', 'in', 'hospedagem', 'Reserva MR-45085 · Ana Souza', 779, 'pix', 'wc8m9s4cuxhd', TIMESTAMP '2026-11-22 15:14:58', NULL);
INSERT INTO transacoes (id, tipo, categoria, descricao, valor, forma_pagamento, reserva_id, ocorrida_em, por) VALUES ('ydwzrd16u9kc', 'in', 'extras', 'Consumos MR-48213 · Ana Souza', 346.5, 'pix', 'res_ana', TIMESTAMP '2026-11-22 15:14:27', NULL);

-- ------------------------------------------------------------
-- Compras
-- ------------------------------------------------------------
INSERT INTO compras (id, categoria, item, fornecedor, valor_estimado, status, solicitado_por, solicitante_id, criado_em, decidido_por, decidido_em, entregue_em, entregue_por) VALUES ('pc1', 'Enxoval & Amenidades', 'Kit amenities (500 unidades)', 'Higitec Distribuidora', 3200, 'aguardando', 'Joana Ribeiro', NULL, TIMESTAMP '2026-11-30 06:00:00', NULL, NULL, NULL, NULL);
INSERT INTO compras (id, categoria, item, fornecedor, valor_estimado, status, solicitado_por, solicitante_id, criado_em, decidido_por, decidido_em, entregue_em, entregue_por) VALUES ('pc2', 'Alimentos & Bebidas', 'Café especial em grãos (30 kg)', 'Torrefação Serra', 2100, 'aprovado', 'Pedro Costa', NULL, TIMESTAMP '2026-11-27 06:00:00', 'Ricardo Alves', NULL, NULL, NULL);
INSERT INTO compras (id, categoria, item, fornecedor, valor_estimado, status, solicitado_por, solicitante_id, criado_em, decidido_por, decidido_em, entregue_em, entregue_por) VALUES ('pc3', 'Manutenção Predial', 'Compressor de ar-condicionado (quarto 306)', 'Frio Total', 7800, 'aguardando', 'Carlos Nunes', NULL, TIMESTAMP '2026-12-01 04:00:00', NULL, NULL, NULL, NULL);
INSERT INTO compras (id, categoria, item, fornecedor, valor_estimado, status, solicitado_por, solicitante_id, criado_em, decidido_por, decidido_em, entregue_em, entregue_por) VALUES ('pc4', 'TI & Sistemas', 'Roteador Wi-Fi do 3º andar', 'NetPro', 1250, 'entregue', 'Fernanda Dias', NULL, TIMESTAMP '2026-11-21 06:00:00', 'Ricardo Alves', NULL, NULL, NULL);

-- ------------------------------------------------------------
-- Contas a pagar e a receber
-- ------------------------------------------------------------
INSERT INTO contas (id, tipo, descricao, parte, vencimento, valor, status, aprovada, aprovada_por, aprovada_em, criada_por_id, criada_por_nome, criada_em, compra_id, liquidada_em, liquidada_por) VALUES ('b1', 'pagar', 'Lavanderia industrial', 'LavaBem Serviços', DATE '2026-11-29', 4800, 'aberta', 1, NULL, NULL, 'st7', 'Fernanda Dias', TIMESTAMP '2026-11-19 06:00:00', NULL, NULL, NULL);
INSERT INTO contas (id, tipo, descricao, parte, vencimento, valor, status, aprovada, aprovada_por, aprovada_em, criada_por_id, criada_por_nome, criada_em, compra_id, liquidada_em, liquidada_por) VALUES ('b2', 'pagar', 'Energia elétrica', 'Distribuidora de energia', DATE '2026-12-06', 6200, 'aberta', 0, NULL, NULL, 'st7', 'Fernanda Dias', TIMESTAMP '2026-11-28 06:00:00', NULL, NULL, NULL);
INSERT INTO contas (id, tipo, descricao, parte, vencimento, valor, status, aprovada, aprovada_por, aprovada_em, criada_por_id, criada_por_nome, criada_em, compra_id, liquidada_em, liquidada_por) VALUES ('b3', 'pagar', 'Amenities', 'Higitec Distribuidora', DATE '2026-12-13', 3200, 'aberta', 0, NULL, NULL, 'st7', 'Fernanda Dias', TIMESTAMP '2026-11-30 06:00:00', NULL, NULL, NULL);
INSERT INTO contas (id, tipo, descricao, parte, vencimento, valor, status, aprovada, aprovada_por, aprovada_em, criada_por_id, criada_por_nome, criada_em, compra_id, liquidada_em, liquidada_por) VALUES ('b4', 'receber', 'Hospedagem faturada (outubro)', 'Alfa Tech Ltda.', DATE '2026-12-08', 5400, 'aberta', 1, NULL, NULL, 'st7', 'Fernanda Dias', TIMESTAMP '2026-11-23 06:00:00', NULL, NULL, NULL);
INSERT INTO contas (id, tipo, descricao, parte, vencimento, valor, status, aprovada, aprovada_por, aprovada_em, criada_por_id, criada_por_nome, criada_em, compra_id, liquidada_em, liquidada_por) VALUES ('b5', 'receber', 'Pacote de grupo', 'Agência Viaje Bem', DATE '2026-11-30', 2900, 'aberta', 1, NULL, NULL, 'st7', 'Fernanda Dias', TIMESTAMP '2026-11-16 06:00:00', NULL, NULL, NULL);

-- ------------------------------------------------------------
-- Fiscal
-- ------------------------------------------------------------
INSERT INTO fiscal_perfil (id, razao, fantasia, cnpj, regime, insc_municipal, insc_estadual, cnae, contador) VALUES ('perfil', 'Tatuyu Hotelaria Ltda.', 'Hotel Tatuyu', '12.345.678/0001-90', 'presumido', '0123456-7', '04.123.456-7', '5510-8/01 · Hotéis', 'Escritório Contábil Rio Negro');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('Alvará de funcionamento', DATE '2027-03-31');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('AVCB · Corpo de Bombeiros', DATE '2026-12-10');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('Licença sanitária · Vigilância', DATE '2027-01-15');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('Cadastur · Ministério do Turismo', DATE '2028-05-20');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('Licença ambiental · IPAAM', DATE '2026-11-30');
INSERT INTO fiscal_documentos (nome, validade) VALUES ('Certificado digital e-CNPJ A1', DATE '2027-02-02');
INSERT INTO fiscal_creditos (id, tipo, esfera, valor, usado) VALUES ('c1', 'ICMS sobre compras de alimentos e bebidas', 'Estadual', 4280, 0);
INSERT INTO fiscal_creditos (id, tipo, esfera, valor, usado) VALUES ('c2', 'ISS retido por empresas clientes (eventos)', 'Municipal', 1650, 0);
INSERT INTO fiscal_creditos (id, tipo, esfera, valor, usado) VALUES ('c3', 'IRRF retido em aplicações financeiras', 'Federal', 920, 0);
INSERT INTO fiscal_creditos (id, tipo, esfera, valor, usado) VALUES ('c4', 'PIS/COFINS pagos a maior (2025)', 'Federal', 3140, 0);
INSERT INTO fiscal_creditos (id, tipo, esfera, valor, usado) VALUES ('c5', 'Saldo negativo de IRPJ do ano anterior', 'Federal', 2600, 0);
INSERT INTO config_sistema (chave, valor) VALUES ('fiscal.calendario', '{"id":"calendario","pagos":{}}');

-- ------------------------------------------------------------
-- Auditoria
-- ------------------------------------------------------------

COMMIT;
